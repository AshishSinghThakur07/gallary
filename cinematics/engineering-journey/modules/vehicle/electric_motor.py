"""Electric traction motor assembly: housing, copper stator, rotor & shaft (EI-12)."""

from __future__ import annotations

import math
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import ELECTRIC_MOTOR_SPEC
from modules.vehicle.motor_housing import build_motor_housing
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_electric_motor(
    motor_anchor: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    motor_root = bpy.data.objects.new("VEH_ElectricMotor_ROOT", None)
    motor_root.location = ELECTRIC_MOTOR_SPEC["local_pos"]
    motor_root.parent = motor_anchor
    collection.objects.link(motor_root)

    housing = build_motor_housing(motor_root, collection)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=36,
        radius=float(ELECTRIC_MOTOR_SPEC["stator_radius_m"]),
        depth=float(ELECTRIC_MOTOR_SPEC["length_m"]) * 0.72,
        rotation=(0.0, math.pi * 0.5, 0.0),
    )
    stator = bpy.context.active_object
    stator.name = "VEH_Motor_Stator"
    stator.data.materials.append(mats["MAT_CopperConductor"])
    ensure_clean_shading(stator)
    stator.parent = motor_root
    for col in list(stator.users_collection):
        col.objects.unlink(stator)
    collection.objects.link(stator)

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=32,
        radius=float(ELECTRIC_MOTOR_SPEC["rotor_radius_m"]),
        depth=float(ELECTRIC_MOTOR_SPEC["length_m"]) * 0.96,
        rotation=(0.0, math.pi * 0.5, 0.0),
    )
    rotor = bpy.context.active_object
    rotor.name = "VEH_Motor_Rotor"
    rotor.data.materials.append(mats["MAT_MachinedMetal"])
    ensure_clean_shading(rotor)
    rotor.parent = motor_root
    for col in list(rotor.users_collection):
        col.objects.unlink(rotor)
    collection.objects.link(rotor)

    return {"root": motor_root, "housing": housing, "stator": stator, "rotor": rotor}
