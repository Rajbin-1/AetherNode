import json
import os
import tempfile
import time
from pathlib import Path

REGISTRY_PATH = Path(__file__).resolve().parent.parent / "models_registry.json"

def probe_cpu():
    threads = os.cpu_count() or 4
    # Multi-round matrix multiply stress test for stable thermal and clock speed averaging
    scores = []
    try:
        import numpy as np
        # 4 consecutive rounds of 1024x1024 float32 matrix operations
        for _ in range(4):
            a = np.random.rand(1024, 1024).astype(np.float32)
            b = np.random.rand(1024, 1024).astype(np.float32)
            t0 = time.perf_counter()
            _ = a @ b
            elapsed = time.perf_counter() - t0
            scores.append(1.0 / max(elapsed, 0.001))
            time.sleep(0.05)
        avg_speed = sum(scores) / len(scores)
        speed_score = min(25.0, max(1.0, avg_speed * 0.8))
    except Exception:
        # Fallback pure-python compute loop if numpy missing
        t0 = time.perf_counter()
        total = 0
        for i in range(4_000_000):
            total += (i % 7) * (i % 5)
        elapsed = time.perf_counter() - t0
        speed_score = min(20.0, max(1.0, 4.0 / max(elapsed, 0.01)))

    return {"threads": threads, "speed_score": round(speed_score, 2)}

def probe_ram():
    try:
        import psutil
        vm = psutil.virtual_memory()
        return {"total_gb": round(vm.total / (1024**3), 2),
                "available_gb": round(vm.available / (1024**3), 2),
                "percent_used": round(vm.percent, 1)}
    except Exception:
        return {"total_gb": 8.0, "available_gb": 4.0, "percent_used": 50.0}

def probe_vram():
    try:
        import pynvml
        pynvml.nvmlInit()
        count = pynvml.nvmlDeviceGetCount()
        if count == 0:
            pynvml.nvmlShutdown()
            return {"vram_gb": 0.0, "vram_free_gb": 0.0, "gpu_name": "CPU Only"}
        h = pynvml.nvmlDeviceGetHandleByIndex(0)
        info = pynvml.nvmlDeviceGetMemoryInfo(h)
        name = pynvml.nvmlDeviceGetName(h)
        gpu_name = name.decode() if isinstance(name, bytes) else str(name)
        pynvml.nvmlShutdown()
        return {"vram_gb": round(info.total / (1024**3), 2),
                "vram_free_gb": round(info.free / (1024**3), 2),
                "gpu_name": gpu_name}
    except Exception:
        pass
    try:
        import subprocess
        cmd = ["nvidia-smi", "--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
        if r.returncode == 0 and r.stdout.strip():
            p = r.stdout.strip().split(",")
            return {"vram_gb": round(int(p[1].strip()) / 1024, 2),
                    "vram_free_gb": round(int(p[2].strip()) / 1024, 2),
                    "gpu_name": p[0].strip()}
    except Exception:
        pass
    return {"vram_gb": 0.0, "vram_free_gb": 0.0, "gpu_name": "CPU Only"}

def probe_disk():
    # 3-pass sustained 64MB sequential block read/write test for accurate storage throughput
    data = bytes(64 * 1024 * 1024)
    write_rates = []
    read_rates = []
    try:
        for _ in range(3):
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".tmp")
            tp = tmp.name
            tmp.close()

            # Measure write speed
            t0 = time.perf_counter()
            with open(tp, "wb") as f:
                f.write(data)
                f.flush()
                os.fsync(f.fileno())
            w = time.perf_counter() - t0
            write_rates.append(len(data) / w / (1024 * 1024))

            # Measure read speed
            t0 = time.perf_counter()
            with open(tp, "rb") as f:
                _ = f.read()
            rt = time.perf_counter() - t0
            read_rates.append(len(data) / rt / (1024 * 1024))

            os.unlink(tp)
            time.sleep(0.05)

        avg_write = sum(write_rates) / len(write_rates)
        avg_read = sum(read_rates) / len(read_rates)
        return {"write_mb_s": round(avg_write, 1), "read_mb_s": round(avg_read, 1)}
    except Exception:
        return {"write_mb_s": 150.0, "read_mb_s": 250.0}

def compute_score(cpu, ram, vram, disk):
    # Weighted evaluation: VRAM (highest weight), RAM headroom, CPU core performance, and SSD transfer speed
    raw = (
        (vram["vram_free_gb"] * 10.0) +
        (ram["available_gb"] * 2.8) +
        (cpu["threads"] * 1.5) +
        (cpu["speed_score"] * 1.2) +
        (disk["read_mb_s"] * 0.02)
    )
    return round(min(100.0, max(5.0, raw)), 1)

def get_tier(score):
    if score < 20:
        return {"id": "edge", "name": "Ultra-Light / Edge", "max_params_b": 1.0, "label": "0.3B – 1B"}
    elif score < 40:
        return {"id": "light", "name": "Lightweight Entry", "max_params_b": 2.0, "label": "1B – 2B"}
    elif score < 65:
        return {"id": "standard", "name": "Standard Everyday", "max_params_b": 4.5, "label": "3B – 4B"}
    elif score < 85:
        return {"id": "performance", "name": "High Performance", "max_params_b": 8.0, "label": "7B – 8B"}
    else:
        return {"id": "highend", "name": "Workstation / Extreme", "max_params_b": 70.0, "label": "14B – 70B"}

def _parse_params(p):
    try:
        return float(p.upper().replace("B", "").strip())
    except Exception:
        return 999.0

def get_recommendations(score, registry_path=REGISTRY_PATH):
    tier = get_tier(score)
    max_p = tier["max_params_b"]
    try:
        with open(registry_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        models = data.get("models", [])
    except Exception:
        return {"easy": None, "recommended": None, "maximum": None,
                "compatible_ids": [], "beyond_ids": []}

    compatible = []
    beyond = []

    for m in models:
        p = _parse_params(m.get("parameters", "999B"))
        entry = (m["id"], p, m.get("featured", False), m.get("name", ""))
        if p <= max_p:
            compatible.append(entry)
        else:
            beyond.append(entry)

    compatible.sort(key=lambda x: x[1])
    beyond.sort(key=lambda x: x[1])

    # Easy: Smallest feasible model (immediate zero-lag startup)
    easy = compatible[0][0] if compatible else "smollm2-360m"

    # Maximum: Highest model within the tier envelope
    maximum = compatible[-1][0] if compatible else (beyond[0][0] if beyond else "qwen2.5-1.5b")

    # Recommended: Best featured model close to optimal target capacity
    target = max_p * 0.75
    featured = [(i, p) for i, p, f, _ in compatible if f]
    cands = featured or [(i, p) for i, p, _, _ in compatible]

    rec = min(cands, key=lambda x: abs(x[1] - target))[0] if cands else "qwen2.5-1.5b"

    return {
        "easy": easy,
        "recommended": rec,
        "maximum": maximum,
        "compatible_ids": [i for i, _, _, _ in compatible],
        "beyond_ids": [i for i, _, _, _ in beyond],
    }

def run_benchmark():
    cpu = probe_cpu()
    ram = probe_ram()
    vram = probe_vram()
    disk = probe_disk()
    score = compute_score(cpu, ram, vram, disk)
    return {
        "score": score,
        "tier": get_tier(score),
        "metrics": {"cpu": cpu, "ram": ram, "vram": vram, "disk": disk},
        "recommendations": get_recommendations(score),
    }

if __name__ == "__main__":
    print(json.dumps(run_benchmark(), indent=2))
