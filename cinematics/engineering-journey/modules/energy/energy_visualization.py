"""Directional orange energy-flow conduit linking solar array -> dock (EI-13)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.solar_config import ENERGY_PATH_WAYPOINTS
from realism.material_library import build_all_realistic_materials


def build_energy_flow_path(collection: bpy.types.Collection) -> bpy.types.Object:
    curve = bpy.data.curves.new(name="SOLAR_EnergyPath_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.016
    curve.bevel_resolution = 6
    spline = curve.splines.new("POLY")
    spline.points.add(len(ENERGY_PATH_WAYPOINTS) - 1)
    for i, (wx, wy, wz) in enumerate(ENERGY_PATH_WAYPOINTS):
        spline.points[i].co = (wx, wy, wz, 1.0)
    obj = bpy.data.objects.new("SOLAR_EnergyFlow_Conduit", curve)
    obj.data.materials.append(build_all_realistic_materials()["MAT_StatusIndicator"])
    collection.objects.link(obj)
    return obj
