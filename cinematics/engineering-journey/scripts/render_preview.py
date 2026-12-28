"""Lightweight still / short-range preview renderer guarded against accidental full renders.

Usage:
    blender --background path/to/scene.blend --python cinematics/engineering-journey/scripts/render_preview.py -- --profile DRAFT --still 1
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import bpy  # type: ignore[import-not-found]

from config.render_config import MAX_PREVIEW_FRAMES_DEFAULT, RENDER_PROFILES
from config.scene_config import SCENE_NAME
from scripts.build_scene import apply_render_profile


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser(description="Render safe low-resolution previews.")
    parser.add_argument("--profile", choices=("DRAFT", "PREVIEW"), default="DRAFT")
    parser.add_argument("--still", type=int, default=None, help="Single frame number to render.")
    parser.add_argument("--frame-start", type=int, default=1)
    parser.add_argument("--frame-end", type=int, default=1)
    parser.add_argument(
        "--out-dir",
        default=str(PROJECT_ROOT / "previews"),
        help="Preview output directory (outside public/).",
    )
    return parser.parse_args(script_args)


def main() -> int:
    args = parse_args()
    scene = bpy.data.scenes.get(SCENE_NAME) or bpy.context.scene
    apply_render_profile(scene, args.profile)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    profile = RENDER_PROFILES[args.profile]

    if args.still is not None:
        scene.frame_set(args.still)
        out_file = out_dir / f"{args.profile.lower()}_f{args.still:04d}.png"
        scene.render.filepath = str(out_file)
        bpy.ops.render.render(write_still=True)
        print(f"[EI-03] Rendered still ({profile.width}x{profile.height}) -> {out_file}")
        return 0

    span = args.frame_end - args.frame_start + 1
    if span <= 0 or span > MAX_PREVIEW_FRAMES_DEFAULT:
        raise ValueError(
            f"Preview range ({span} frames) exceeds safety cap of {MAX_PREVIEW_FRAMES_DEFAULT}."
        )

    scene.frame_start = args.frame_start
    scene.frame_end = args.frame_end
    scene.render.filepath = str(out_dir / f"{args.profile.lower()}_####.png")
    bpy.ops.render.render(animation=True)
    print(f"[EI-03] Rendered preview frames {args.frame_start}-{args.frame_end} -> {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
