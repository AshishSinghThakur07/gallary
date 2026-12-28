"""Final FFmpeg video & WebP poster encoder targeting `public/media/engineering-journey/` (EI-28).

Supports `--dry-run`. Never creates empty placeholder MP4/WebP files.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Dict, Tuple

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from utils.tool_paths import find_ffmpeg_tool

REPO_ROOT = PROJECT_ROOT.parent.parent
PUBLIC_MEDIA_DIR = REPO_ROOT / "public" / "media" / "engineering-journey"

# Exact EI-28 deliverables matching website config
TARGETS: Tuple[Dict[str, object], ...] = (
    {"id": "intro-desktop", "w": 1920, "h": 1080, "fps": 30, "crf": 22, "mp4": "intro-desktop.mp4", "poster": "intro-desktop.webp"},
    {"id": "intro-mobile", "w": 1080, "h": 1920, "fps": 30, "crf": 23, "mp4": "intro-mobile.mp4", "poster": "intro-mobile.webp"},
    {"id": "film-desktop", "w": 1920, "h": 1080, "fps": 30, "crf": 21, "mp4": "film-desktop.mp4", "poster": "film-desktop.webp"},
    {"id": "film-mobile", "w": 1080, "h": 1920, "fps": 30, "crf": 22, "mp4": "film-mobile.mp4", "poster": "film-mobile.webp"},
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Encode final H.264 MP4 & WebP posters (EI-28).")
    parser.add_argument("--frames-root", default=str(PROJECT_ROOT / "exports" / "frames"))
    parser.add_argument("--out-dir", default=str(PUBLIC_MEDIA_DIR))
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    ffmpeg = find_ffmpeg_tool("ffmpeg")
    print(f"[EI-28] ffmpeg={ffmpeg or 'NOT_FOUND'} out_dir={args.out_dir}")

    out_dir = Path(args.out_dir)
    for t in TARGETS:
        pat = str(Path(args.frames_root) / str(t["id"]) / "frame_%04d.png")
        mp4 = out_dir / str(t["mp4"])
        poster = out_dir / str(t["poster"])
        cmd = [
            ffmpeg or "ffmpeg", "-y", "-framerate", str(t["fps"]), "-i", pat,
            "-vf", f"scale={t['w']}:{t['h']}:flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", str(t["crf"]),
            "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
            "-color_trc", "bt709", "-colorspace", "bt709",
            "-movflags", "+faststart", "-an", str(mp4),
        ]
        poster_cmd = [
            ffmpeg or "ffmpeg", "-y", "-i", str(Path(args.frames_root) / str(t["id"]) / "frame_0001.png"),
            "-c:v", "libwebp", "-quality", "82", str(poster),
        ]
        if args.dry_run or not ffmpeg:
            print("PLAN_MP4:", " ".join(cmd))
            print("PLAN_POSTER:", " ".join(poster_cmd))
        else:
            out_dir.mkdir(parents=True, exist_ok=True)
            subprocess.run(cmd, check=True)
            subprocess.run(poster_cmd, check=True)

    if not ffmpeg and not args.dry_run:
        print("[EI-28] BLOCKED: FFmpeg is not installed locally.")
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
