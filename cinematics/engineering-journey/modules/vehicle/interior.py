"""Essential right-hand-drive cabin: seats, console & steering wheel (EI-16)."""

from __future__ import annotations

import math
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import DRIVER_SEAT_LOCAL, PASSENGER_SEAT_LOCAL
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_interior(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    navy = mats["MAT_IndustrialNavy"]
    dark_steel = mats["MAT_DarkSteel"]
    parts: Dict[str, bpy.types.Object] = {}

    for label, pos in (("Driver", DRIVER_SEAT_LOCAL), ("Passenger", PASSENGER_SEAT_LOCAL)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
        seat = bpy.context.active_object
        seat.name = f"VEH_Seat_{label}"
        seat.scale = (0.46, 0.48, 0.56)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        seat.data.materials.append(navy)
        apply_micro_bevel(seat, width_m=0.018, segments=2)
        ensure_clean_shading(seat)
        seat.parent = body_root
        for c in list(seat.users_collection):
            c.objects.unlink(seat)
        collection.objects.link(seat)
        parts[f"seat_{label.lower()}"] = seat

    # Steering wheel on RIGHT side (+0.36) for Indian RHD layout
    bpy.ops.mesh.primitive_torus_add(
        major_segments=32, minor_segments=10, major_radius=0.16, minor_radius=0.018,
        location=(DRIVER_SEAT_LOCAL[0], 0.36, 0.84), rotation=(math.radians(68.0), 0.0, 0.0),
    )
    wheel = bpy.context.active_object
    wheel.name = "VEH_SteeringWheel_RHD"
    wheel.data.materials.append(dark_steel)
    ensure_clean_shading(wheel)
    wheel.parent = body_root
    for c in list(wheel.users_collection):
        c.objects.unlink(wheel)
    collection.objects.link(wheel)
    parts["steering_wheel"] = wheel

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.14, 0.58))
    console = bpy.context.active_object
    console.name = "VEH_CenterConsole"
    console.scale = (0.24, 0.92, 0.30)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    console.data.materials.append(navy)
    apply_micro_bevel(console, width_m=0.008, segments=2)
    console.parent = body_root
    for c in list(console.users_collection):
        c.objects.unlink(console)
    collection.objects.link(console)
    parts["console"] = console
    return parts
