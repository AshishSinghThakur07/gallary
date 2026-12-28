"""Isolated EI-04 material validation scene (separate `.blend`, never in final film).

Usage (requires Blender 3.6 LTS or 4.x):
    blender --background --python cinematics/engineering-journey/scripts/build_material_validation.py -- --render-still
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import bpy  # type: ignore[import-not-found]

from config.material_config import VALIDATION_SWATCH_IDS
from modules.camera import setup_cameras
from modules.environment import (
    configure_color_management,
    get_or_create_project_scene,
    link_exclusively,
    setup_collections,
)
from modules.lighting import setup_studio_lighting
from modules.materials import build_all_materials
from scripts.build_scene import apply_render_profile

VALIDATION_SCENE_NAME = "RRGI_EI04_MaterialValidation"


def build_validation_swatches(scene: bpy.types.Scene) -> None:
    cols = setup_collections(scene)
    mats = build_all_materials(rebuild=True)
    setup_studio_lighting(cols["13_LIGHTING"])
    setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=False, enable_dof=False)
    cam = scene.camera
    if cam is not None:
        pos_ctl = bpy.data.objects.get("CAMERA_POSITION")
        look_tgt = bpy.data.objects.get("CAMERA_LOOK_TARGET")
        if pos_ctl is not None:
            pos_ctl.location = (0.0, -5.0, 3.0)
        if look_tgt is not None:
            look_tgt.location = (0.0, 0.0, 0.35)
        cam.data.lens = 36.0
    configure_color_management(scene)

    # Neutral studio plinth for readable material comparison
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.08))
    plinth = bpy.context.active_object
    plinth.name = "VAL_Studio_Plinth"
    plinth.dimensions = (9.5, 4.2, 0.16)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    plinth.data.materials.append(mats["MAT_IndustrialNavy"])
    link_exclusively(plinth, cols["00_ENVIRONMENT"])

    # 3x3 grid of bevelled shader spheres / glass cylinder
    for idx, mat_id in enumerate(VALIDATION_SWATCH_IDS):
        col = idx % 3
        row = idx // 3
        x = (col - 1) * 1.65
        y = (1 - row) * 1.25
        if mat_id == "MAT_LaboratoryGlass":
            bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.38, depth=0.82, location=(x, y, 0.41))
        elif mat_id == "MAT_SolarCell":
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.22))
            obj = bpy.context.active_object
            obj.dimensions = (0.95, 0.72, 0.06)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            obj.rotation_euler = (-0.38, 0.0, 0.0)
            obj.name = f"VAL_{mat_id}"
            obj.data.materials.append(mats[mat_id])
            link_exclusively(obj, cols["00_ENVIRONMENT"])
            continue
        else:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.40, location=(x, y, 0.40))

        obj = bpy.context.active_object
        obj.name = f"VAL_{mat_id}"
        bpy.ops.object.shade_smooth()
        obj.data.materials.clear()
        obj.data.materials.append(mats[mat_id])
        link_exclusively(obj, cols["00_ENVIRONMENT"])


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else []
    parser = argparse.ArgumentParser(description="Build EI-04 material validation scene.")
    parser.add_argument("--render-still", action="store_true", help="Render 640x360 DRAFT swatch frame.")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei04-material-validation.blend"),
    )
    args = parser.parse_args(script_args)

    scene = get_or_create_project_scene(VALIDATION_SCENE_NAME)
    build_validation_swatches(scene)
    apply_render_profile(scene, "DRAFT")

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-04] Saved material validation scene -> {out_blend}")

    if args.render_still:
        out_img = PROJECT_ROOT / "previews" / "ei04_materials_draft.png"
        out_img.parent.mkdir(parents=True, exist_ok=True)
        scene.render.filepath = str(out_img)
        bpy.ops.render.render(write_still=True)
        print(f"[EI-04] Rendered swatch preview -> {out_img}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
