"""FFmpeg encoding command generator & runner (reserved for EI-28 exports).

Supports `--dry-run` on machines where FFmpeg is not installed yet.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path
from typing import List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.render_config import (
    ENCODING_TARGETS,
    OPTIONAL_WEBM_CODEC,
    OPTIONAL_WEBM_CRF,
    POSTER_FILENAMES,
    EncodingTarget,
)


def build_mp4_command(target: EncodingTarget, input_pattern: str, output_file: Path) -> List[str]:
    cmd = [
        "ffmpeg",
        "-y",
        "-framerate",
        str(target.fps),
        "-i",
        input_pattern,
        "-vf",
        f"scale={target.width}:{target.height}:flags=lanczos",
        "-c:v",
        target.codec,
        "-preset",
        "medium",
        "-crf",
        str(target.crf),
        "-pix_fmt",
        target.pix_fmt,
        "-color_primaries",
        target.color_primaries,
        "-color_trc",
        target.color_primaries,
        "-colorspace",
        target.color_primaries,
        "-movflags",
        "+faststart",
    ]
    if not target.audio:
        cmd.append("-an")
    cmd.append(str(output_file))
    return cmd


def build_webm_command(target: EncodingTarget, input_pattern: str, output_file: Path) -> List[str]:
    return [
        "ffmpeg",
        "-y",
        "-framerate",
        str(target.fps),
        "-i",
        input_pattern,
        "-vf",
        f"scale={target.width}:{target.height}:flags=lanczos",
        "-c:v",
        OPTIONAL_WEBM_CODEC,
        "-b:v",
        "0",
        "-crf",
        str(OPTIONAL_WEBM_CRF),
        "-row-mt",
        "1",
        "-an",
        str(output_file),
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description="Encode rendered PNG sequences via FFmpeg (EI-28).")
    parser.add_argument("--frames-dir", default=str(PROJECT_ROOT / "exports" / "frames"))
    parser.add_argument("--out-dir", default=str(PROJECT_ROOT / "exports"))
    parser.add_argument("--include-webm", action="store_true")
    parser.add_argument("--dry-run", action="store_true", help="Print planned commands without encoding.")
    args = parser.parse_args()

    ffmpeg = shutil.which("ffmpeg")
    ffprobe = shutil.which("ffprobe")
    print(f"[EI-03] ffmpeg={ffmpeg or 'NOT_FOUND'} ffprobe={ffprobe or 'NOT_FOUND'}")

    out_root = Path(args.out_dir)
    for target in ENCODING_TARGETS:
        input_pattern = str(Path(args.frames_dir) / target.subdir / "frame_%04d.png")
        mp4_path = out_root / target.subdir / target.filename
        cmd = build_mp4_command(target, input_pattern, mp4_path)
        if args.dry_run or not ffmpeg:
            print("PLAN:", " ".join(cmd))
        else:
            mp4_path.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(cmd, check=True)

        if args.include_webm:
            webm_path = mp4_path.with_suffix(".webm")
            wcmd = build_webm_command(target, input_pattern, webm_path)
            if args.dry_run or not ffmpeg:
                print("PLAN:", " ".join(wcmd))
            else:
                subprocess.run(wcmd, check=True)

    for variant, poster in POSTER_FILENAMES.items():
        print(f"PLAN_POSTER[{variant}]: {out_root / 'posters' / poster}")

    if not ffmpeg and not args.dry_run:
        print("[EI-03] FFmpeg is not installed; rerun with --dry-run or install FFmpeg first.")
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
