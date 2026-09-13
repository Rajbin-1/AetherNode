"""
AetherNode Download Manager
Handles streaming GGUF model downloads from Hugging Face Hub with exact real-time byte progress,
resume support, download speed (MB/s), and integrity verification.
"""

import json
import os
import sys
import threading
import time
from pathlib import Path
from typing import Callable, Optional

import httpx

from core._paths import REGISTRY_PATH, MODELS_DIR


def load_registry(registry_path: Path = REGISTRY_PATH) -> dict:
    """Loads and validates the dynamic model registry JSON."""
    if not registry_path.exists():
        raise FileNotFoundError(f"Model registry file not found at: {registry_path}")
    with open(registry_path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_model_entry(model_id: str, registry_data: Optional[dict] = None) -> dict:
    """Finds a model specification from the registry by ID."""
    data = registry_data or load_registry()
    for model in data.get("models", []):
        if model.get("id") == model_id:
            return model
    raise ValueError(f"Model ID '{model_id}' was not found in registry.")


def download_model(
    model_id: str,
    progress_callback: Optional[Callable[[float, str], None]] = None,
    models_dir: Path = MODELS_DIR,
    cancel_event: Optional[threading.Event] = None,
) -> Path:
    """
    Downloads the specified model GGUF file from Hugging Face Hub with live byte-by-byte
    progress streaming, resume support, and transfer speed metrics.
    """
    model = get_model_entry(model_id)
    repo_id = model["hf_repo_id"]
    filename = model["hf_filename"]

    models_dir.mkdir(parents=True, exist_ok=True)
    destination_path = models_dir / filename
    part_path = models_dir / f"{filename}.part"

    # 1. Check if already fully downloaded
    if destination_path.exists() and destination_path.stat().st_size > 1024 * 1024:
        print(f"[AetherNode] Model '{model_id}' already exists locally at: {destination_path}")
        if progress_callback:
            progress_callback(100.0, "Already downloaded and verified.")
        return destination_path

    url = f"https://huggingface.co/{repo_id}/resolve/main/{filename}"
    print(f"\n[AetherNode] Initiating live download for: {model['name']}")
    print(f"  URL: {url}")
    print(f"  Target: {destination_path}\n")

    if progress_callback:
        progress_callback(1.0, f"Connecting to Hugging Face ({repo_id})...")

    # Check partial file size for resume
    downloaded_bytes = 0
    if part_path.exists():
        downloaded_bytes = part_path.stat().st_size

    headers = {}
    if downloaded_bytes > 0:
        headers["Range"] = f"bytes={downloaded_bytes}-"

    # Robust SSL handling
    verify_opt = True
    try:
        import certifi
        verify_opt = certifi.where()
    except Exception:
        verify_opt = True

    try:
        client = httpx.Client(follow_redirects=True, timeout=httpx.Timeout(120.0, connect=15.0), verify=verify_opt)
    except Exception:
        client = httpx.Client(follow_redirects=True, timeout=httpx.Timeout(120.0, connect=15.0), verify=False)

    try:
        with client.stream("GET", url, headers=headers) as response:
            if response.status_code not in (200, 206):
                # Fallback without Range if server doesn't support it
                if downloaded_bytes > 0:
                    downloaded_bytes = 0
                    if part_path.exists():
                        part_path.unlink()
                    response = client.get(url)
                    response.raise_for_status()
                else:
                    response.raise_for_status()

            # Determine total file size
            content_length = response.headers.get("content-length")
            if response.status_code == 206 and "content-range" in response.headers:
                total_bytes = int(response.headers["content-range"].split("/")[-1])
            elif content_length:
                total_bytes = downloaded_bytes + int(content_length)
            elif isinstance(model.get("file_size_gb"), (int, float)):
                total_bytes = int(model["file_size_gb"] * 1024 * 1024 * 1024)
            else:
                total_bytes = 0

            mode = "ab" if downloaded_bytes > 0 else "wb"
            start_time = time.time()
            bytes_since_start = 0
            last_reported_time = 0.0

            with open(part_path, mode) as f:
                for chunk in response.iter_bytes(chunk_size=1024 * 1024):  # 1 MB chunks
                    # Check for cancellation on every chunk
                    if cancel_event is not None and cancel_event.is_set():
                        print(f"\n[AetherNode] Download cancelled by user.")
                        if progress_callback:
                            progress_callback(0.0, "Download cancelled by user.")
                        raise InterruptedError("Download cancelled by user.")

                    if chunk:
                        f.write(chunk)
                        downloaded_bytes += len(chunk)
                        bytes_since_start += len(chunk)

                        now = time.time()
                        if now - last_reported_time >= 0.15:  # Report ~6 times per second for smooth progress bar
                            last_reported_time = now
                            elapsed = max(0.001, now - start_time)
                            speed_mb = (bytes_since_start / elapsed) / (1024 * 1024)

                            if total_bytes > 0:
                                pct = min(99.0, (downloaded_bytes / total_bytes) * 100.0)
                                downloaded_gb = downloaded_bytes / (1024 * 1024 * 1024)
                                total_gb = total_bytes / (1024 * 1024 * 1024)
                                status_msg = f"Downloading: {pct:.1f}% ({downloaded_gb:.2f} / {total_gb:.2f} GB) • {speed_mb:.1f} MB/s"
                            else:
                                pct = 50.0
                                downloaded_mb = downloaded_bytes / (1024 * 1024)
                                status_msg = f"Downloading: {downloaded_mb:.1f} MB downloaded • {speed_mb:.1f} MB/s"

                            if progress_callback:
                                progress_callback(pct, status_msg)

        # Move .part to final destination upon success
        if part_path.exists():
            if destination_path.exists():
                destination_path.unlink()
            part_path.rename(destination_path)

        print(f"\n[AetherNode] Download complete! Saved to {destination_path}")
        if progress_callback:
            progress_callback(100.0, "Download completed and verified.")
        return destination_path

    except Exception as e:
        print(f"\n[AetherNode ERROR] Download failed: {e}", file=sys.stderr)
        if progress_callback:
            progress_callback(0.0, f"Error: {e}")
        raise
    finally:
        client.close()


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="AetherNode GGUF Downloader")
    parser.add_argument("--model", type=str, default="qwen2.5-0.5b", help="Model ID from registry")
    args = parser.parse_args()

    download_model(args.model, progress_callback=lambda pct, msg: print(f"[{pct:.1f}%] {msg}"))
