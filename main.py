"""
AetherNode Universal Application Launcher
Launches the full unified offline AI Gateway, background services,
and opens the modern Web Dashboard automatically in the default browser.
Works in both normal Python execution and PyInstaller-frozen bundles.
"""

import os
import sys
import threading
import time
import webbrowser
from pathlib import Path

# ─── PyInstaller-compatible root path setup ────────────────────────────────────
# When frozen, sys._MEIPASS is the _internal/ temp dir. We must add it to
# sys.path so `import core.*` works inside the bundle.
if getattr(sys, "frozen", False):
    _bundle_root = Path(sys._MEIPASS)
    if str(_bundle_root) not in sys.path:
        sys.path.insert(0, str(_bundle_root))
else:
    _bundle_root = Path(__file__).resolve().parent
    if str(_bundle_root) not in sys.path:
        sys.path.insert(0, str(_bundle_root))

import uvicorn
from core.proxy import app as fastapi_app, GATEWAY_PORT, ACTIVE_API_KEY


def open_browser_delayed(url: str, delay: float = 1.5):
    """Opens browser once the uvicorn gateway has started."""
    time.sleep(delay)
    print(f"[AetherNode] Opening web dashboard: {url}")
    try:
        webbrowser.open(url)
    except Exception as e:
        print(f"[AetherNode] Note: Open {url} in your browser ({e})")


def main():
    print("=" * 64)
    print("   ⚡ AETHERNODE — LOCAL OFFLINE AI GATEWAY & DASHBOARD")
    print("=" * 64)
    print(f"  • Local Dashboard: http://localhost:{GATEWAY_PORT}")
    print(f"  • API Endpoint:    http://localhost:{GATEWAY_PORT}/v1")
    print(f"  • Bearer Token:    {ACTIVE_API_KEY}")
    print("=" * 64)
    print("\n[AetherNode] Initializing local gateway services...\n")

    dashboard_url = f"http://localhost:{GATEWAY_PORT}"

    # Launch browser automatically
    browser_thread = threading.Thread(
        target=open_browser_delayed, args=(dashboard_url,), daemon=True
    )
    browser_thread.start()

    # Run FastAPI gateway serving both REST API and full compiled React UI
    uvicorn.run(fastapi_app, host="0.0.0.0", port=GATEWAY_PORT, log_level="info")


if __name__ == "__main__":
    main()
