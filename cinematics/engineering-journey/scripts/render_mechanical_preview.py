"""Isolated EI-10 DRAFT preview renderer (frames 1-110 or keyframe samples only).

Never writes into public/ or overwrites final video exports.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.mechanical_sequence_config import (
    KEYFRAME_SAMPLES,
    PREVIEW_END_FRAME,
    PREVIEW_START_FRAME,
)


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else argv[1:]
    parser = argparse.ArgumentParser(description="Render EI-10 mechanical DRAFT preview.")
    parser.add_argument("--keyframes-only", action="store_true")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei10-mechanical-master.blend"),
    )
    args = parser.parse_args(script_args)

    try:
        import bpy  # type: ignore[import-not-found]
    except ImportError:
        print("[EI-10] Blender (`bpy`) is not installed; preview render skipped.")
        return 0

    from animation.mechanical_assembly_master import build_mechanical_master_scene
    from scripts.build_scene import apply_render_profile

    scene = build_mechanical_master_scene()
    apply_render_profile(scene, "DRAFT")

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-10] Saved integrated scene -> {out_blend}")

    out_dir = PROJECT_ROOT / "previews" / "ei10-mechanical"
    out_dir.mkdir(parents=True, exist_ok=True)

    if args.keyframes_only:
        for frame in KEYFRAME_SAMPLES:
            scene.frame_set(frame)
            img = out_dir / f"ei10_draft_f{frame:04d}.png"
            scene.render.filepath = str(img)
            bpy.ops.render.render(write_still=True)
            print(f"[EI-10] Rendered keyframe {frame} -> {img}")
    else:
        scene.frame_start = PREVIEW_START_FRAME
        scene.frame_end = PREVIEW_END_FRAME
        scene.render.filepath = str(out_dir / "ei10_draft_####.png")
        bpy.ops.render.render(animation=True)
        print(f"[EI-10] Rendered frames {PREVIEW_START_FRAME}-{PREVIEW_END_FRAME} -> {out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
