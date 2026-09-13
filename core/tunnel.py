"""
AetherNode Cloudflare Quick-Tunnel Manager
Manages launching `cloudflared tunnel --url http://localhost:8000` as a background
subprocess, automatically downloading the binary on first run if not already installed,
and parsing the public `https://*.trycloudflare.com` URL to expose in the AetherNode UI.
"""

import os
import platform
import re
import shutil
import ssl
import stat
import subprocess
import sys
import threading
import time
import urllib.request
from pathlib import Path
from typing import Any, Dict, Optional

# Base directory setup
BASE_DIR = Path(__file__).resolve().parent.parent
BIN_DIR = BASE_DIR / "bin"
CLOUDFLARED_DOWNLOAD_URLS = {
    ("windows", "x86_64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe",
    ("windows", "amd64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe",
    ("windows", "arm64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-arm64.exe",
    ("linux", "x86_64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64",
    ("linux", "amd64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64",
    ("linux", "aarch64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64",
    ("linux", "arm64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64",
    ("darwin", "x86_64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64.tgz",
    ("darwin", "arm64"): "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64.tgz",
}


class CloudflareTunnelManager:
    """Manages the lifecycle of a cloudflared quick-tunnel."""

    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super(CloudflareTunnelManager, cls).__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self):
        if getattr(self, "_initialized", False):
            return
        self._initialized = True
        self.process: Optional[subprocess.Popen] = None
        self.public_url: Optional[str] = None
        self.status: str = "stopped"  # stopped, downloading, starting, active, error
        self.error_message: Optional[str] = None
        self.started_at: Optional[float] = None
        self.binary_path: Optional[Path] = None
        self._monitor_thread: Optional[threading.Thread] = None

    def get_binary_path(self) -> Optional[Path]:
        """Checks PATH or bin/ for the cloudflared executable."""
        # 1. System PATH
        system_bin = shutil.which("cloudflared")
        if system_bin:
            return Path(system_bin)

        # 2. Local bin directory
        exe_name = "cloudflared.exe" if platform.system().lower() == "windows" else "cloudflared"
        local_bin = BIN_DIR / exe_name
        if local_bin.exists():
            return local_bin

        return None

    def ensure_binary(self) -> Path:
        """Finds or downloads the cloudflared binary automatically."""
        existing = self.get_binary_path()
        if existing and existing.exists():
            self.binary_path = existing
            return existing

        BIN_DIR.mkdir(parents=True, exist_ok=True)
        system = platform.system().lower()
        machine = platform.machine().lower()

        key = (system, machine)
        if key not in CLOUDFLARED_DOWNLOAD_URLS:
            # Fallback for common aliases
            if "x86_64" in machine or "amd64" in machine:
                machine = "amd64" if system == "windows" else "x86_64"
            elif "arm" in machine or "aarch64" in machine:
                machine = "arm64"
            key = (system, machine)

        download_url = CLOUDFLARED_DOWNLOAD_URLS.get(key)
        if not download_url:
            raise RuntimeError(f"Unsupported OS/Architecture for automated cloudflared download: {system} {machine}")

        exe_name = "cloudflared.exe" if system == "windows" else "cloudflared"
        target_path = BIN_DIR / exe_name

        self.status = "downloading"
        print(f"[AetherNode Tunnel] Downloading cloudflared binary from {download_url} to {target_path}...")
        
        # Download binary with robust SSL context handling (fixes missing Windows root certs / certifi)
        temp_target_path = BIN_DIR / f"{exe_name}.part"
        ssl_ctx = None
        try:
            import certifi
            ssl_ctx = ssl.create_default_context(cafile=certifi.where())
        except Exception:
            try:
                ssl_ctx = ssl.create_default_context()
            except Exception:
                ssl_ctx = ssl._create_unverified_context()

        headers = {"User-Agent": "AetherNode/1.0"}
        req = urllib.request.Request(download_url, headers=headers)
        
        def do_download(ctx):
            with urllib.request.urlopen(req, context=ctx) as response:
                with open(temp_target_path, "wb") as out_file:
                    while True:
                        chunk = response.read(64 * 1024)
                        if not chunk:
                            break
                        out_file.write(chunk)
            if temp_target_path.exists():
                if target_path.exists():
                    target_path.unlink()
                temp_target_path.replace(target_path)

        try:
            do_download(ssl_ctx)
        except urllib.error.URLError as url_err:
            # Fallback to unverified SSL context if standard verification fails
            print(f"[AetherNode Tunnel] Retrying download with unverified SSL context due to: {url_err}")
            unverified_ctx = ssl._create_unverified_context()
            do_download(unverified_ctx)

        # Grant execute permissions on POSIX
        if system != "windows":
            st = os.stat(target_path)
            os.chmod(target_path, st.st_mode | stat.S_IEXEC | stat.S_IXGRP | stat.S_IXOTH)

        print("[AetherNode Tunnel] cloudflared binary successfully installed.")
        self.binary_path = target_path
        return target_path

    def start_tunnel(self, local_port: int = 8000) -> Dict[str, Any]:
        """Starts the cloudflared quick tunnel in a background subprocess and captures the public URL."""
        with self._lock:
            if self.process and self.process.poll() is None:
                return self.get_status()

            self.status = "starting"
            self.public_url = None
            self.error_message = None
            self.started_at = time.time()

        try:
            bin_path = self.ensure_binary()
        except Exception as e:
            self.status = "error"
            self.error_message = f"Failed to acquire cloudflared binary: {e}"
            print(f"[AetherNode Tunnel] {self.error_message}")
            return self.get_status()

        cmd = [
            str(bin_path),
            "tunnel",
            "--url",
            f"http://127.0.0.1:{local_port}",
            "--no-autoupdate",
        ]

        try:
            # Launch cloudflared with stderr & stdout captured
            creationflags = 0
            if platform.system().lower() == "windows":
                creationflags = subprocess.CREATE_NO_WINDOW if hasattr(subprocess, "CREATE_NO_WINDOW") else 0x08000000

            self.process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                creationflags=creationflags,
            )

            # Start background thread to capture URL
            self._monitor_thread = threading.Thread(target=self._monitor_output, daemon=True)
            self._monitor_thread.start()

            # Wait briefly for URL extraction
            timeout = 15.0
            start_wait = time.time()
            while time.time() - start_wait < timeout:
                if self.public_url:
                    break
                if self.status == "error":
                    break
                if self.process.poll() is not None:
                    self.status = "error"
                    self.error_message = "Tunnel process terminated unexpectedly."
                    break
                time.sleep(0.2)

        except Exception as e:
            self.status = "error"
            self.error_message = f"Failed to launch cloudflared: {e}"
            print(f"[AetherNode Tunnel] {self.error_message}")

        return self.get_status()

    def _monitor_output(self):
        """Monitors stdout/stderr stream from cloudflared and parses trycloudflare.com URL."""
        url_pattern = re.compile(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com")
        
        if not self.process or not self.process.stdout:
            return

        for line in iter(self.process.stdout.readline, ""):
            if not line:
                break
            line_str = line.strip()
            # Look for trycloudflare.com URL
            match = url_pattern.search(line_str)
            if match:
                url = match.group(0)
                with self._lock:
                    self.public_url = url
                    self.status = "active"
                print(f"\n[AetherNode Tunnel] >>> Public Remote API URL Active: {self.public_url} <<<\n")

        # Process exited
        with self._lock:
            if self.status != "stopped":
                self.status = "stopped"
                self.public_url = None

    def stop_tunnel(self) -> Dict[str, Any]:
        """Stops the active cloudflared process."""
        with self._lock:
            if self.process:
                try:
                    self.process.terminate()
                    try:
                        self.process.wait(timeout=3)
                    except subprocess.TimeoutExpired:
                        self.process.kill()
                except Exception as e:
                    print(f"[AetherNode Tunnel] Error stopping tunnel: {e}")
                finally:
                    self.process = None

            self.status = "stopped"
            self.public_url = None
            self.started_at = None
            self.error_message = None

        print("[AetherNode Tunnel] Public tunnel stopped.")
        return self.get_status()

    def get_status(self) -> Dict[str, Any]:
        """Returns current tunnel state."""
        is_running = self.process is not None and self.process.poll() is None
        if not is_running and self.status == "active":
            self.status = "stopped"
            self.public_url = None

        uptime_sec = round(time.time() - self.started_at, 1) if (is_running and self.started_at) else 0.0

        return {
            "status": self.status,
            "active": is_running and bool(self.public_url),
            "public_url": self.public_url,
            "public_api_url": f"{self.public_url}/v1" if self.public_url else None,
            "error": self.error_message,
            "uptime_seconds": uptime_sec,
        }


# Singleton accessor
tunnel_manager = CloudflareTunnelManager()
