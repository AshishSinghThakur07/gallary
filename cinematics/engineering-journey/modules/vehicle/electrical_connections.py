"""Organized high-voltage orange electrical harness & inverter PCU (EI-12)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import HV_CABLE_WAYPOINTS, POWER_CONTROL_UNIT_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_electrical_connections(
    vehicle_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    px, py, pz = POWER_CONTROL_UNIT_SPEC["local_pos"]
    dx, dy, dz = POWER_CONTROL_UNIT_SPEC["dimensions_xyz_m"]

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px, py, pz))
    pcu = bpy.context.active_object
    pcu.name = "VEH_PowerControlUnit"
    pcu.scale = (dx, dy, dz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    pcu.data.materials.append(mats["MAT_BatteryHousing"])
    apply_micro_bevel(pcu, width_m=0.004, segments=2)
    ensure_clean_shading(pcu)
    pcu.parent = vehicle_root
    for col in list(pcu.users_collection):
        col.objects.unlink(pcu)
    collection.objects.link(pcu)

    curve = bpy.data.curves.new(name="VEH_HV_Cable_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.014
    curve.bevel_resolution = 6
    spline = curve.splines.new("POLY")
    spline.points.add(len(HV_CABLE_WAYPOINTS) - 1)
    for i, (wx, wy, wz) in enumerate(HV_CABLE_WAYPOINTS):
        spline.points[i].co = (wx, wy, wz, 1.0)
    cable = bpy.data.objects.new("VEH_HV_Harness_BatteryFeed", curve)
    cable.data.materials.append(mats["MAT_SignatureOrange"])
    cable.parent = vehicle_root
    collection.objects.link(cable)

    return {"pcu": pcu, "hv_cable": cable}
