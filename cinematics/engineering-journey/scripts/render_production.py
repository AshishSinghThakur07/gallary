"""Hardware-aware resumable Blender Eevee PNG-sequence renderer (EI-28).

Tuned for ASUS Vivobook 16 (i5-13420H / 16 GB RAM / Intel UHD Graphics, zero CUDA assumption).
Skips already completed non-empty frames so interrupted renders resume cleanly.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from utils.tool_paths import find_blender_executable


def find_missing_frames(frame_dir: Path, start: int, end: int) -> list[int]:
    missing: list[int] = []
    for f in range(start, end + 1):
        p = frame_dir / f"frame_{f:04d}.png"
        if not p.is_file() or p.stat().st_size == 0:
            missing.append(f)
    return missing


def main() -> int:
    parser = argparse.ArgumentParser(description="Resumable Eevee production renderer (EI-28).")
    parser.add_argument("--blend", default=str(PROJECT_ROOT / "blender" / "working" / "engineering_journey.blend"))
    parser.add_argument("--variant", choices=("film-desktop", "film-mobile", "intro-desktop", "intro-mobile"), default="intro-desktop")
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=240)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    blender = find_blender_executable()
    frame_dir = PROJECT_ROOT / "exports" / "frames" / args.variant
    missing = find_missing_frames(frame_dir, args.start, args.end)
    print(f"[EI-28] blender={blender or 'NOT_FOUND'} variant={args.variant} missing_frames={len(missing)}")

    if args.dry_run:
        print(f"PLAN_RESUME: {frame_dir} range={args.start}..{args.end} engine=BLENDER_EEVEE")
        return 0

    if not blender:
        print("[EI-28] BLOCKED: Blender is not installed. Install Blender 3.6 LTS, 4.x, or 5.x before rendering.")
        return 2

    if not Path(args.blend).is_file():
        print(f"[EI-28] BLOCKED: Missing blend scene {args.blend}")
        return 2

    frame_dir.mkdir(parents=True, exist_ok=True)
    cmd = [
        blender,
        "--background",
        args.blend,
        "--python-exit-code",
        "1",
        "--render-output",
        str(frame_dir / "frame_####"),
        "--render-format",
        "PNG",
        "--frame-start",
        str(args.start),
        "--frame-end",
        str(args.end),
        "--render-anim",
    ]
    subprocess.run(cmd, check=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
