"""Five-spoke brushed alloy wheel rim builder (EI-11, zero brand logos)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import RIM_RADIUS_M, TIRE_WIDTH_M, WHEEL_GEOMETRY_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_wheel_rim(
    name: str,
    side_sign: int,
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    """Create alloy barrel & 5 sculpted spokes rotated cleanly around local X."""
    mats = build_all_realistic_materials()
    alu = mats["MAT_BrushedAluminum"]

    bpy.ops.mesh.primitive_torus_add(
        major_segments=48,
        minor_segments=12,
        major_radius=RIM_RADIUS_M - 0.012,
        minor_radius=0.022,
        location=(side_sign * (TIRE_WIDTH_M * 0.28), 0.0, 0.0),
        rotation=(0.0, math.pi * 0.5, 0.0),
    )
    rim = bpy.context.active_object
    rim.name = name
    rim.data.materials.append(alu)
    ensure_clean_shading(rim)
    rim.parent = parent
    for col in list(rim.users_collection):
        col.objects.unlink(rim)
    collection.objects.link(rim)

    spokes = int(WHEEL_GEOMETRY_SPEC["rim_spokes"])
    for si in range(spokes):
        ang = 2.0 * math.pi * si / spokes
        r_mid = RIM_RADIUS_M * 0.52
        bpy.ops.mesh.primitive_cube_add(
            size=1.0,
            location=(side_sign * (TIRE_WIDTH_M * 0.28), r_mid * math.cos(ang), r_mid * math.sin(ang)),
            rotation=(ang, 0.0, 0.0),
        )
        spoke = bpy.context.active_object
        spoke.name = f"{name}_Spoke_{si + 1}"
        spoke.scale = (0.026, RIM_RADIUS_M * 0.72, 0.036)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        spoke.data.materials.append(alu)
        apply_micro_bevel(spoke, width_m=0.003, segments=2)
        ensure_clean_shading(spoke)
        spoke.parent = rim
        for col in list(spoke.users_collection):
            col.objects.unlink(spoke)
        collection.objects.link(spoke)
    return rim
