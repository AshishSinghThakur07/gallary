"""Engine bay cradle rails & transmission clearance frame (EI-12)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import POWER_SPLIT_UNIT_SPEC
from config.vehicle_config import ENGINE_BAY_CENTER_LOCAL
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_engine_bay(
    engine_bay_empty: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Construct structural side rails & bell-housing cradle matching existing EI-08 engine."""
    mats = build_all_realistic_materials()
    dark_steel = mats["MAT_DarkSteel"]
    alu = mats["MAT_BrushedAluminum"]
    ex, ey, ez = ENGINE_BAY_CENTER_LOCAL
    parts: Dict[str, bpy.types.Object] = {}

    for side, sx in (("L", -0.32), ("R", 0.32)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(ex + sx, ey, ez - 0.16))
        rail = bpy.context.active_object
        rail.name = f"VEH_EngineBay_Rail_{side}"
        rail.scale = (0.06, 0.72, 0.08)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        rail.data.materials.append(dark_steel)
        apply_micro_bevel(rail, width_m=0.003, segments=2)
        ensure_clean_shading(rail)
        rail.parent = engine_bay_empty
        for col in list(rail.users_collection):
            col.objects.unlink(rail)
        collection.objects.link(rail)
        parts[f"rail_{side}"] = rail

    # Power-split transaxle housing connecting flywheel & electric motor
    px, py, pz = POWER_SPLIT_UNIT_SPEC["local_pos"]
    dx, dy, dz = POWER_SPLIT_UNIT_SPEC["dimensions_xyz_m"]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px, py, pz))
    ps = bpy.context.active_object
    ps.name = "VEH_PowerSplit_Transaxle"
    ps.scale = (dx, dy, dz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ps.data.materials.append(alu)
    apply_micro_bevel(ps, width_m=0.006, segments=2)
    ensure_clean_shading(ps)
    ps.parent = engine_bay_empty
    for col in list(ps.users_collection):
        col.objects.unlink(ps)
    collection.objects.link(ps)
    parts["transaxle"] = ps
    return parts
