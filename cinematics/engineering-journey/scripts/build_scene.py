"""Central reproducible Blender entry point for RRGI EXHIBITION 2026.

Usage (requires Blender 3.6 LTS or 4.x):
    blender --background --python cinematics/engineering-journey/scripts/build_scene.py -- --profile DRAFT
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import bpy  # type: ignore[import-not-found]

from config.render_config import RENDER_PROFILES
from modules.camera import setup_cameras
from modules.environment import (
    get_or_create_project_scene,
    setup_collections,
    setup_world_and_ground,
)
from modules.lighting import setup_studio_lighting
from modules.materials import build_all_materials
from modules.timeline import configure_timeline


def apply_render_profile(scene: bpy.types.Scene, profile_id: str) -> None:
    profile = RENDER_PROFILES[profile_id]
    scene.render.resolution_x = profile.width
    scene.render.resolution_y = profile.height
    scene.render.resolution_percentage = 100
    scene.render.fps = profile.fps
    scene.render.image_settings.file_format = profile.file_format
    scene.render.use_motion_blur = profile.use_motion_blur

    eevee = getattr(scene, "eevee", None)
    if eevee is not None:
        if hasattr(eevee, "taa_render_samples"):
            eevee.taa_render_samples = profile.samples
        if hasattr(eevee, "shadow_cube_size"):
            eevee.shadow_cube_size = profile.shadow_cube_size
        if hasattr(eevee, "use_bloom"):
            eevee.use_bloom = profile.use_bloom_or_glare
        if hasattr(eevee, "use_volumetric_lights"):
            eevee.use_volumetric_lights = profile.use_volumetrics

    cam = bpy.data.objects.get(profile.camera_name)
    if cam is not None:
        scene.camera = cam


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser(description="Build RRGI Engineering Journey Blender scene.")
    parser.add_argument(
        "--profile",
        choices=tuple(RENDER_PROFILES.keys()),
        default="DRAFT",
        help="Render profile to apply (default: DRAFT).",
    )
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "engineering-journey-base.blend"),
        help="Explicit destination .blend path (never overwrites unrelated user files).",
    )
    parser.add_argument("--no-save", action="store_true", help="Build in memory without saving.")
    return parser.parse_args(script_args)


def main() -> int:
    args = parse_args()
    scene = get_or_create_project_scene()
    collections = setup_collections(scene)
    materials = build_all_materials()
    setup_world_and_ground(
        scene,
        collections["00_ENVIRONMENT"],
        collections["14_CONTROLS"],
        materials["MAT_IndustrialNavy"],
        materials["MAT_ArchitecturalIvory"],
        materials["MAT_SignatureOrange"],
    )
    setup_studio_lighting(collections["13_LIGHTING"])
    setup_cameras(scene, collections["12_CAMERA"], collections["14_CONTROLS"])
    configure_timeline(scene)
    apply_render_profile(scene, args.profile)

    if not args.no_save:
        out_path = Path(args.save)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(out_path))
        print(f"[EI-03] Saved dedicated scene -> {out_path}")
    else:
        print("[EI-03] Built dedicated scene in memory (--no-save).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
