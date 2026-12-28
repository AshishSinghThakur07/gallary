"""Restrained orange electrical activation pulse handoff to EI-16 (frames 240-250)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.battery_transfer_config import ACTIVATION_PULSE_WAYPOINTS, BATTERY_TRANSFER_WINDOWS
from realism.material_library import build_all_realistic_materials


def build_and_animate_activation_pulse(
    vehicle_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    curve = bpy.data.curves.new(name="VEH_ActivationPulse_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.012
    curve.bevel_resolution = 6
    spline = curve.splines.new("POLY")
    spline.points.add(len(ACTIVATION_PULSE_WAYPOINTS) - 1)
    for i, (wx, wy, wz) in enumerate(ACTIVATION_PULSE_WAYPOINTS):
        spline.points[i].co = (wx, wy, wz, 1.0)
    obj = bpy.data.objects.new("VEH_ActivationPulse_ToDashboard", curve)
    obj.data.materials.append(build_all_realistic_materials()["MAT_StatusIndicator"])
    obj.parent = vehicle_root
    collection.objects.link(obj)

    f_start, f_end = BATTERY_TRANSFER_WINDOWS["electrical_activation_handoff"]
    curve.bevel_factor_end = 0.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f_start)
    curve.bevel_factor_end = 1.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f_end)
    return obj
