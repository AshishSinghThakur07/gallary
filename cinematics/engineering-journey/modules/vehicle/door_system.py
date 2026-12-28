"""Rigid-hinged side doors preparing right-hand-drive DOOR_FR for EI-23 exit (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import DOOR_PIVOTS_LOCAL
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_door_system(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    paint = mats["MAT_AutomotivePaint"]
    dark_steel = mats["MAT_DarkSteel"]
    doors: Dict[str, bpy.types.Object] = {}
    for hinge_name, (hx, hy, hz) in DOOR_PIVOTS_LOCAL.items():
        door_id = hinge_name.replace("_HINGE", "")
        side_sign = 1.0 if hx > 0 else -1.0
        pivot = bpy.data.objects.new(hinge_name, None)
        pivot.empty_display_type = "ARROWS"
        pivot.empty_display_size = 0.14
        pivot.location = (hx, hy, hz)
        pivot.parent = body_root
        collection.objects.link(pivot)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.44, 0.0))
        panel = bpy.context.active_object
        panel.name = f"VEH_{door_id}_Panel"
        panel.scale = (0.09, 0.88, 0.56)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        panel.data.materials.append(paint)
        apply_micro_bevel(panel, width_m=0.008, segments=3)
        ensure_clean_shading(panel)
        panel.parent = pivot
        for c in list(panel.users_collection):
            c.objects.unlink(panel)
        collection.objects.link(panel)

        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side_sign * 0.052, -0.72, 0.10))
        handle = bpy.context.active_object
        handle.name = f"VEH_{door_id}_Handle"
        handle.scale = (0.025, 0.14, 0.026)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        handle.data.materials.append(dark_steel)
        handle.parent = panel
        for c in list(handle.users_collection):
            c.objects.unlink(handle)
        collection.objects.link(handle)
        doors[door_id] = pivot
    return doors
