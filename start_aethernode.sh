#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "======================================================================"
echo "   AETHERNODE - OFFLINE LOCAL AI GATEWAY & SHARING PLATFORM"
echo "======================================================================"
echo ""

# 1. Check Python
if ! command -v python3 &> /dev/null; then
    if ! command -v python &> /dev/null; then
        echo "[ERROR] Python 3 is required. Please install python3."
        exit 1
    else
        PY=python
    fi
else
    PY=python3
fi

# 2. Check and install dependencies if missing
echo "[AetherNode] Verifying required Python packages..."
$PY -c "import fastapi, uvicorn, httpx, pydantic, certifi" &> /dev/null || {
    echo "[AetherNode] Installing dependencies (fastapi, uvicorn, httpx, certifi, psutil)..."
    $PY -m pip install fastapi uvicorn httpx pydantic certifi psutil
}

# 3. Launch the unified application
echo "[AetherNode] Launching Gateway and opening dashboard..."
$PY main.py
