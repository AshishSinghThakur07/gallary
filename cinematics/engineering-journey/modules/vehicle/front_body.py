"""Front bumper, hood & sculpted front quarter panels (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import BODY_PANEL_SPECS
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def _panel_box(name: str, key: str, mat: bpy.types.Material, parent: bpy.types.Object, col: bpy.types.Collection, bevel_m: float = 0.008) -> bpy.types.Object:
    spec = BODY_PANEL_SPECS[key]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=spec["loc"])
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = spec["scale"]
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    apply_micro_bevel(obj, width_m=bevel_m, segments=3)
    ensure_clean_shading(obj)
    obj.parent = parent
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def build_front_body(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    paint = mats["MAT_AutomotivePaint"]
    navy = mats["MAT_IndustrialNavy"]
    return {
        "hood": _panel_box("VEH_Hood", "hood", paint, body_root, collection, 0.012),
        "front_bumper": _panel_box("VEH_FrontBumper", "front_bumper", navy, body_root, collection, 0.010),
        "quarter_fl": _panel_box("VEH_Quarter_FL", "quarter_fl", paint, body_root, collection, 0.010),
        "quarter_fr": _panel_box("VEH_Quarter_FR", "quarter_fr", paint, body_root, collection, 0.010),
    }
