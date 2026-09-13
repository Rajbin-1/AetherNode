@echo off
setlocal enabledelayedexpansion

title AetherNode - Local Offline AI Gateway
color 0B

echo ======================================================================
echo    AETHERNODE - OFFLINE LOCAL AI GATEWAY ^& SHARING PLATFORM
echo ======================================================================
echo.

cd /d "%~dp0"

:: 1. Check Python
where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python 3 is not found in your system PATH.
    echo Please install Python 3.10+ from https://www.python.org and re-run.
    pause
    exit /b 1
)

:: 2. Check and install dependencies if missing
echo [AetherNode] Verifying required Python packages...
python -c "import fastapi, uvicorn, httpx, pydantic, certifi" >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [AetherNode] Installing dependencies (fastapi, uvicorn, httpx, certifi, psutil)...
    python -m pip install fastapi uvicorn httpx pydantic certifi psutil >nul 2>nul
)

:: 3. Launch the unified application
echo [AetherNode] Launching Gateway and opening dashboard...
python main.py

pause
