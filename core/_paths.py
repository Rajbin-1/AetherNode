"""
AetherNode path resolution utility.
Handles both normal Python execution and PyInstaller-frozen bundles.

In a frozen bundle, sys._MEIPASS points to the temp extraction directory
where bundled files (dist/, bin/, models_registry.json) live.
At runtime, we want user data (models/, active_api_key.txt) to live next
to the EXE, not inside the temp extraction -- so we use two roots:

  BUNDLE_DIR  - where bundled read-only assets live (sys._MEIPASS or repo root)
  DATA_DIR    - where user-writable data lives (next to the EXE / repo root)
"""

import os
import sys
from pathlib import Path


def get_bundle_dir() -> Path:
    """Read-only bundled assets: dist/, bin/, models_registry.json."""
    if getattr(sys, "frozen", False):
        # PyInstaller single-folder bundle: _MEIPASS is the _internal/ folder
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent.parent


def get_data_dir() -> Path:
    """User-writable data root: lives beside the EXE when frozen."""
    if getattr(sys, "frozen", False):
        # sys.executable points to AetherNode.exe; its parent is the writable dir
        return Path(sys.executable).parent
    return Path(__file__).resolve().parent.parent


BUNDLE_DIR: Path = get_bundle_dir()
DATA_DIR: Path = get_data_dir()

# Commonly used paths
BIN_DIR:           Path = BUNDLE_DIR / "bin"
DIST_DIR:          Path = BUNDLE_DIR / "dist"
REGISTRY_PATH:     Path = BUNDLE_DIR / "models_registry.json"
MODELS_DIR:        Path = DATA_DIR   / "models"
KEY_FILE:          Path = DATA_DIR   / "active_api_key.txt"
