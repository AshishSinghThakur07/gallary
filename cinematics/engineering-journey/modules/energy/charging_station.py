"""Compact energy-management charging controller housing (EI-13)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.solar_config import CHARGING_STATION_ORIGIN
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_charging_controller(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    cx, cy, cz = CHARGING_STATION_ORIGIN
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx + 0.58, cy, cz + 0.25))
    ctrl = bpy.context.active_object
    ctrl.name = "SOLAR_ChargeController"
    ctrl.scale = (0.32, 0.42, 0.52)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ctrl.data.materials.append(mats["MAT_BatteryHousing"])
    apply_micro_bevel(ctrl, width_m=0.005, segments=2)
    ensure_clean_shading(ctrl)
    for col in list(ctrl.users_collection):
        col.objects.unlink(ctrl)
    collection.objects.link(ctrl)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx + 0.415, cy, cz + 0.34))
    led = bpy.context.active_object
    led.name = "SOLAR_Controller_StatusLED"
    led.scale = (0.015, 0.16, 0.025)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    led.data.materials.append(mats["MAT_StatusIndicator"])
    led.parent = ctrl
    for col in list(led.users_collection):
        col.objects.unlink(led)
    collection.objects.link(led)
    return {"controller": ctrl, "status_led": led}
