"""Brake disc (rotating) & stationary knuckle-mounted caliper (EI-11)."""

from __future__ import annotations

import math
from typing import Tuple

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import BRAKE_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_brake_assembly(
    suffix: str,
    side_sign: int,
    wheel_spin_root: bpy.types.Object,
    knuckle_parent: bpy.types.Object,
    knuckle_local_pos: Tuple[float, float, float],
    collection: bpy.types.Collection,
) -> Tuple[bpy.types.Object, bpy.types.Object]:
    """Attach rotating disc to `wheel_spin_root` and stationary caliper to `knuckle_parent`."""
    mats = build_all_realistic_materials()
    disc_r = float(BRAKE_SPEC["disc_radius_m"])
    disc_t = float(BRAKE_SPEC["disc_thickness_m"])

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=48, radius=disc_r, depth=disc_t, location=(-side_sign * 0.032, 0.0, 0.0), rotation=(0.0, math.pi * 0.5, 0.0)
    )
    disc = bpy.context.active_object
    disc.name = f"VEH_BrakeDisc_{suffix}"
    disc.data.materials.append(mats["MAT_MachinedMetal"])
    ensure_clean_shading(disc)
    disc.parent = wheel_spin_root
    for col in list(disc.users_collection):
        col.objects.unlink(disc)
    collection.objects.link(disc)

    # Caliper parented strictly to stationary suspension knuckle — NEVER spins with wheel!
    bpy.ops.mesh.primitive_cube_add(
        size=1.0,
        location=(knuckle_local_pos[0] - side_sign * 0.032, knuckle_local_pos[1] - disc_r * 0.72, knuckle_local_pos[2] + 0.06),
    )
    caliper = bpy.context.active_object
    caliper.name = f"VEH_BrakeCaliper_{suffix}"
    caliper.scale = (0.068, 0.095, 0.14)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    caliper.data.materials.append(mats["MAT_SignatureOrange"])
    apply_micro_bevel(caliper, width_m=0.004, segments=2)
    ensure_clean_shading(caliper)
    caliper.parent = knuckle_parent
    for col in list(caliper.users_collection):
        col.objects.unlink(caliper)
    collection.objects.link(caliper)
    return disc, caliper
