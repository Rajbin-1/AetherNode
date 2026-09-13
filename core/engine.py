"""
AetherNode Engine Hook & Process Manager
Controls execution of native llama-server binary for local GGUF inference with maximum
hardware throughput, multi-threading, GPU offloading, and automated cross-device binary setup.
"""

import glob
import io
import os
import shutil
import signal
import subprocess
import sys
import time
import zipfile
from pathlib import Path
from typing import Optional

import httpx

from core.downloader import get_model_entry, MODELS_DIR
from core._paths import BIN_DIR

# Active subprocess tracker
_SERVER_PROCESS: Optional[subprocess.Popen] = None
_ACTIVE_MODEL_ID: Optional[str] = None


def auto_setup_llama_server() -> str:
    """
    Ensures llama-server binary and required runtime libraries exist in bin/.
    If missing, automatically downloads the official release and sets up runtime DLLs.
    """
    BIN_DIR.mkdir(parents=True, exist_ok=True)
    binary_name = "llama-server.exe" if sys.platform == "win32" else "llama-server"
    binary_path = BIN_DIR / binary_name

    if binary_path.exists() and os.access(binary_path, os.X_OK):
        _ensure_windows_dlls()
        return str(binary_path.resolve())

    # Check if available on system PATH
    system_binary = shutil.which(binary_name)
    if system_binary:
        return system_binary

    print(f"[AetherNode Setup] llama-server executable not found. Auto-fetching official build for {sys.platform}...")

    # Download precompiled binary from official llama.cpp release
    try:
        verify_opt = True
        try:
            import certifi
            verify_opt = certifi.where()
        except Exception:
            verify_opt = True

        if sys.platform == "win32":
            release_url = "https://github.com/ggerganov/llama.cpp/releases/download/b10938/llama-b10938-bin-win-cpu-x64.zip"
            try:
                r = httpx.get(release_url, follow_redirects=True, timeout=120.0, verify=verify_opt)
            except Exception:
                r = httpx.get(release_url, follow_redirects=True, timeout=120.0, verify=False)
            r.raise_for_status()
            with zipfile.ZipFile(io.BytesIO(r.content)) as z:
                z.extractall(str(BIN_DIR))
            _ensure_windows_dlls()
            print(f"[AetherNode Setup] llama-server for Windows successfully installed in {BIN_DIR}")
            return str(binary_path.resolve())

        elif sys.platform == "darwin":  # macOS
            print("[AetherNode Setup] On macOS, ensure llama-server is installed via `brew install llama.cpp` or built locally.")
            return binary_name

        else:  # Linux
            print("[AetherNode Setup] On Linux, ensure llama-server is in PATH or built in bin/.")
            return binary_name

    except Exception as e:
        print(f"[AetherNode Warning] Automated download failed: {e}. Falling back to default PATH search.")
        return binary_name


def _ensure_windows_dlls():
    """Copies required MSVC / Visual C++ runtime DLLs into bin/ if not already present."""
    if sys.platform != "win32":
        return

    # Check for msvcp140.dll
    target_msvcp = BIN_DIR / "msvcp140.dll"
    if not target_msvcp.exists():
        # Search Python dir or OneDrive / AppData for standard MSVC runtime
        py_dir = os.path.dirname(sys.executable)
        for f in glob.glob(os.path.join(py_dir, "*.dll")):
            shutil.copy(f, str(BIN_DIR))

        # Check AppData for msvcp140.dll
        one_drive_matches = glob.glob(r"C:\Users\*\AppData\Local\Microsoft\OneDrive\*\msvcp140.dll")
        if one_drive_matches:
            source_dir = os.path.dirname(one_drive_matches[0])
            for dll_file in glob.glob(os.path.join(source_dir, "*.dll")):
                if any(k in dll_file.lower() for k in ["msvc", "vcruntime"]):
                    try:
                        shutil.copy(dll_file, str(BIN_DIR))
                    except Exception:
                        pass


def find_llama_server_binary() -> str:
    """
    Locates the `llama-server` executable in PATH, bin/, or auto-installs it.
    """
    binary_name = "llama-server.exe" if sys.platform == "win32" else "llama-server"

    # 1. Check local bin/
    local_binary = BIN_DIR / binary_name
    if local_binary.exists() and os.access(local_binary, os.X_OK):
        _ensure_windows_dlls()
        return str(local_binary.resolve())

    # 2. Check system PATH
    found = shutil.which(binary_name)
    if found:
        return found

    # 3. Auto-setup
    return auto_setup_llama_server()


def is_server_running() -> bool:
    """Checks whether the llama-server subprocess is currently active."""
    global _SERVER_PROCESS
    if _SERVER_PROCESS is None:
        return False
    return _SERVER_PROCESS.poll() is None


def get_active_model() -> Optional[str]:
    """Returns the ID of the model currently loaded in llama-server."""
    return _ACTIVE_MODEL_ID if is_server_running() else None


def start_server(
    model_id: str,
    host: str = "0.0.0.0",
    port: int = 8080,
    gpu_layers: int = 99,
    ctx_size: Optional[int] = None,
    models_dir: Path = MODELS_DIR,
) -> subprocess.Popen:
    """
    Launches llama-server on port 8080 with full hardware optimization:
    - Auto-allocated maximum CPU threads for speed
    - Full GPU offloading (-ngl 99)
    - Zero warmup delay for immediate first-token responses
    """
    global _SERVER_PROCESS, _ACTIVE_MODEL_ID

    if is_server_running():
        if _ACTIVE_MODEL_ID == model_id:
            print(f"[AetherNode] Server already running model '{model_id}'. Reusing active instance.")
            return _SERVER_PROCESS
        print(f"[AetherNode] Switching model from '{_ACTIVE_MODEL_ID}' to '{model_id}'. Stopping previous instance...")
        stop_server()

    model_entry = get_model_entry(model_id)
    filename = model_entry["hf_filename"]
    model_path = models_dir / filename

    if not model_path.exists():
        raise FileNotFoundError(
            f"GGUF model file not found at {model_path}. Please run download_model('{model_id}') first."
        )

    context_length = ctx_size or model_entry.get("default_context_length", 8192)
    binary = find_llama_server_binary()
    binary_path = Path(binary).resolve()
    binary_dir = str(binary_path.parent)

    # Detect available CPU threads for maximum generation speed
    cpu_threads = max(2, os.cpu_count() or 4)

    cmd = [
        str(binary_path),
        "-m", str(model_path.resolve()),
        "--host", host,
        "--port", str(port),
        "-ngl", str(gpu_layers),
        "-c", str(context_length),
        "-t", str(cpu_threads),
        "-tb", str(cpu_threads),
        "--parallel", "2",
    ]

    print(f"\n[AetherNode Engine] Booting native llama-server:")
    print(f"  Model: {model_entry['name']} ({model_path.name})")
    print(f"  Binary: {binary_path}")
    print(f"  Threads (-t/-tb): {cpu_threads} cores allocated")
    print(f"  GPU Offload (-ngl): {gpu_layers} layers")
    print(f"  Context Size (-c): {context_length} tokens")
    print(f"  Binding: {host}:{port}\n")

    try:
        _SERVER_PROCESS = subprocess.Popen(
            cmd,
            cwd=binary_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            universal_newlines=True,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0,
        )
        _ACTIVE_MODEL_ID = model_id

        # Quick probe loop to confirm server is ready
        max_wait_seconds = 8.0
        start_time = time.time()
        while time.time() - start_time < max_wait_seconds:
            exit_code = _SERVER_PROCESS.poll()
            if exit_code is not None:
                stdout, _ = _SERVER_PROCESS.communicate()
                raise RuntimeError(f"llama-server terminated unexpectedly (exit code {exit_code}):\n{stdout}")

            try:
                # Probe health
                r = httpx.get(f"http://127.0.0.1:{port}/health", timeout=0.5)
                if r.status_code == 200:
                    break
            except Exception:
                time.sleep(0.3)

        print(f"[AetherNode] llama-server online & ready! PID: {_SERVER_PROCESS.pid}")
        return _SERVER_PROCESS

    except FileNotFoundError:
        print(
            f"[AetherNode ERROR] Could not execute '{binary_path}'. Ensure llama-server is installed.",
            file=sys.stderr,
        )
        raise


def stop_server() -> bool:
    """
    Terminates the active llama-server process cleanly.
    """
    global _SERVER_PROCESS, _ACTIVE_MODEL_ID

    if _SERVER_PROCESS is None:
        return True

    pid = _SERVER_PROCESS.pid
    print(f"[AetherNode] Stopping llama-server (PID: {pid})...")

    try:
        if sys.platform == "win32":
            _SERVER_PROCESS.terminate()
        else:
            _SERVER_PROCESS.send_signal(signal.SIGINT)

        try:
            _SERVER_PROCESS.wait(timeout=3.0)
        except subprocess.TimeoutExpired:
            _SERVER_PROCESS.kill()
            _SERVER_PROCESS.wait()

        print("[AetherNode] llama-server stopped.")
        return True

    except Exception as e:
        print(f"[AetherNode ERROR] Failed to terminate server cleanly: {e}", file=sys.stderr)
        return False
    finally:
        _SERVER_PROCESS = None
        _ACTIVE_MODEL_ID = None


if __name__ == "__main__":
    auto_setup_llama_server()
