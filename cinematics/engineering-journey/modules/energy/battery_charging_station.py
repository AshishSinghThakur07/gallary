"""Battery charging dock cradle & disengageable connector plug (EI-14)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PICKUP_WORLD
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_battery_charging_station(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    bx, by, bz = BATTERY_PICKUP_WORLD

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx, by, bz * 0.42))
    dock = bpy.context.active_object
    dock.name = "BAT_ChargingDock_Base"
    dock.scale = (0.86, 1.08, bz * 0.84)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    dock.data.materials.append(mats["MAT_IndustrialNavy"])
    apply_micro_bevel(dock, width_m=0.008, segments=2)
    ensure_clean_shading(dock)
    for col in list(dock.users_collection):
        col.objects.unlink(dock)
    collection.objects.link(dock)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx + 0.40, by, bz + 0.04))
    plug = bpy.context.active_object
    plug.name = "BAT_ChargingConnector"
    plug.scale = (0.14, 0.14, 0.08)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    plug.data.materials.append(mats["MAT_SignatureOrange"])
    apply_micro_bevel(plug, width_m=0.004, segments=2)
    ensure_clean_shading(plug)
    for col in list(plug.users_collection):
        col.objects.unlink(plug)
    collection.objects.link(plug)
    return {"dock": dock, "connector": plug}
