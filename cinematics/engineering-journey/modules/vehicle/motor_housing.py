"""Finned cylindrical traction motor outer shell (EI-12)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import ELECTRIC_MOTOR_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_motor_housing(
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    mats = build_all_realistic_materials()
    r = float(ELECTRIC_MOTOR_SPEC["outer_radius_m"])
    length = float(ELECTRIC_MOTOR_SPEC["length_m"])
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=length, rotation=(0.0, math.pi * 0.5, 0.0))
    housing = bpy.context.active_object
    housing.name = "VEH_Motor_Housing"
    housing.data.materials.append(mats["MAT_BrushedAluminum"])
    apply_micro_bevel(housing, width_m=0.003, segments=2)
    ensure_clean_shading(housing)
    housing.parent = parent
    for col in list(housing.users_collection):
        col.objects.unlink(housing)
    collection.objects.link(housing)

    fins = int(ELECTRIC_MOTOR_SPEC["cooling_fins"])
    for i in range(fins):
        ang = 2.0 * math.pi * i / fins
        bpy.ops.mesh.primitive_cube_add(
            size=1.0,
            location=(0.0, (r + 0.009) * math.cos(ang), (r + 0.009) * math.sin(ang)),
            rotation=(ang, 0.0, 0.0),
        )
        fin = bpy.context.active_object
        fin.name = f"VEH_Motor_Fin_{i + 1}"
        fin.scale = (length * 0.84, 0.018, 0.007)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        fin.data.materials.append(mats["MAT_DarkSteel"])
        fin.parent = housing
        for col in list(fin.users_collection):
            col.objects.unlink(fin)
        collection.objects.link(fin)
    return housing
