"""Auto-discovery helpers for Blender, FFmpeg, and FFprobe on Windows/POSIX."""

from __future__ import annotations

import shutil
from pathlib import Path
from typing import Optional


def find_blender_executable() -> Optional[str]:
    on_path = shutil.which("blender")
    if on_path:
        return on_path
    pf = Path(r"C:\Program Files\Blender Foundation")
    if pf.is_dir():
        candidates = sorted(pf.glob("Blender*/blender.exe"), reverse=True)
        for cand in candidates:
            if cand.is_file():
                return str(cand)
    return None


def find_ffmpeg_tool(name: str = "ffmpeg") -> Optional[str]:
    on_path = shutil.which(name)
    if on_path:
        return on_path
    winget_root = Path.home() / "AppData" / "Local" / "Microsoft" / "WinGet" / "Packages"
    if winget_root.is_dir():
        exe_name = f"{name}.exe" if not name.endswith(".exe") else name
        matches = sorted(winget_root.glob(f"*FFmpeg*/**/bin/{exe_name}"), reverse=True)
        for m in matches:
            if m.is_file():
                return str(m)
    return None
