"""Proxy previsualization scene builder & 11-frame DRAFT camera preview renderer.

Usage (requires Blender 3.6 LTS or 4.x):
    blender --background --python cinematics/engineering-journey/scripts/render_camera_preview.py -- --render-keyframes
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import bpy  # type: ignore[import-not-found]

from config.shot_config import INSPECTION_FRAMES, PROXY_VOLUMES, SCENE_ANCHORS
from modules.camera import setup_cameras
from modules.environment import (
    get_or_create_project_scene,
    link_exclusively,
    setup_collections,
    setup_world_and_ground,
)
from modules.lighting import setup_studio_lighting
from modules.materials import build_all_materials
from modules.timeline import configure_timeline
from scripts.build_scene import apply_render_profile

PREVIS_SCENE_NAME = "RRGI_EI05_CameraPrevis"


def build_proxy_volumes(cols, mats) -> None:
    for pv in PROXY_VOLUMES:
        if bpy.data.objects.get(pv.name) is not None:
            continue
        cx, cy, cz = SCENE_ANCHORS[pv.anchor]
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, cz))
        obj = bpy.context.active_object
        obj.name = pv.name
        obj.dimensions = pv.dimensions_xyz
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.clear()
        obj.data.materials.append(mats[pv.material_id])
        link_exclusively(obj, cols["00_ENVIRONMENT"])


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser(description="Build EI-05 proxy camera previs scene.")
    parser.add_argument("--variant", choices=("desktop", "mobile"), default="desktop")
    parser.add_argument("--render-keyframes", action="store_true", help="Render ONLY the 11 DRAFT inspection stills.")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei05-camera-previs.blend"),
    )
    args = parser.parse_args(script_args)

    scene = get_or_create_project_scene(PREVIS_SCENE_NAME)
    cols = setup_collections(scene)
    mats = build_all_materials()
    setup_world_and_ground(
        scene,
        cols["00_ENVIRONMENT"],
        cols["14_CONTROLS"],
        mats["MAT_IndustrialNavy"],
        mats["MAT_ArchitecturalIvory"],
        mats["MAT_SignatureOrange"],
    )
    setup_studio_lighting(cols["13_LIGHTING"])
    cams = setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=True, enable_dof=False)
    configure_timeline(scene)
    build_proxy_volumes(cols, mats)

    apply_render_profile(scene, "DRAFT")
    if args.variant == "mobile":
        scene.camera = cams["CAM_Mobile_Main"]
        scene.render.resolution_x = 360
        scene.render.resolution_y = 640

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-05] Saved camera previs scene -> {out_blend}")

    if args.render_keyframes:
        out_dir = PROJECT_ROOT / "previews" / "ei05-camera" / args.variant
        out_dir.mkdir(parents=True, exist_ok=True)
        for frame in INSPECTION_FRAMES:
            scene.frame_set(frame)
            out_file = out_dir / f"ei05_{args.variant}_f{frame:04d}.png"
            scene.render.filepath = str(out_file)
            bpy.ops.render.render(write_still=True)
            print(f"[EI-05] Rendered DRAFT keyframe {frame} -> {out_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
