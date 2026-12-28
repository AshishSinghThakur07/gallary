"""Structural longitudinal rails, cross members & subframe geometry (EI-11)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import (
    FRONT_AXLE_Y,
    GROUND_CLEARANCE_M,
    RAIL_HEIGHT_Z,
    RAIL_LEN_Y,
    RAIL_OFFSET_X,
    RAIL_WIDTH_X,
    RAIL_Z,
    REAR_AXLE_Y,
)
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def _make_box(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
    mat: bpy.types.Material,
    bevel_m: float = 0.0035,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    apply_micro_bevel(obj, width_m=bevel_m, segments=2)
    ensure_clean_shading(obj)
    obj.parent = parent
    for col in list(obj.users_collection):
        col.objects.unlink(obj)
    collection.objects.link(obj)
    return obj


def build_chassis_structure(
    chassis_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Create longitudinal frame rails, underbody deck, cross members & subframes."""
    mats = build_all_realistic_materials()
    dark_steel = mats["MAT_DarkSteel"]
    aluminum = mats["MAT_BrushedAluminum"]
    orange = mats["MAT_SignatureOrange"]

    parts: Dict[str, bpy.types.Object] = {}
    for side, sx in (("L", -RAIL_OFFSET_X), ("R", RAIL_OFFSET_X)):
        parts[f"rail_{side}"] = _make_box(
            f"VEH_Chassis_Rail_{side}",
            (sx, 0.0, RAIL_Z),
            (RAIL_WIDTH_X, RAIL_LEN_Y, RAIL_HEIGHT_Z),
            chassis_root,
            collection,
            dark_steel,
        )

    # Underbody structural floor pan leaving recessed clearance beneath battery bay
    parts["underbody"] = _make_box(
        "VEH_Underbody_Platform",
        (0.0, 0.0, GROUND_CLEARANCE_M + 0.02),
        (1.36, 2.95, 0.04),
        chassis_root,
        collection,
        dark_steel,
    )

    # Four transverse cross members framing front bay, mid bulkhead, battery rear & tail
    for idx, cy in enumerate((1.62, 0.54, -1.08, -1.68)):
        parts[f"cross_{idx}"] = _make_box(
            f"VEH_CrossMember_{idx + 1}",
            (0.0, cy, RAIL_Z),
            (RAIL_OFFSET_X * 2.0 + 0.08, 0.11, 0.09),
            chassis_root,
            collection,
            aluminum,
        )

    # Front & rear subframes supporting suspension arms
    parts["subframe_front"] = _make_box(
        "VEH_Subframe_Front",
        (0.0, FRONT_AXLE_Y, GROUND_CLEARANCE_M + 0.10),
        (0.96, 0.64, 0.08),
        chassis_root,
        collection,
        dark_steel,
    )
    parts["subframe_rear"] = _make_box(
        "VEH_Subframe_Rear",
        (0.0, REAR_AXLE_Y, GROUND_CLEARANCE_M + 0.10),
        (0.98, 0.56, 0.08),
        chassis_root,
        collection,
        dark_steel,
    )
    # Restrained Signature Orange side sill structural accent
    for side, sx in (("L", -0.68), ("R", 0.68)):
        parts[f"sill_accent_{side}"] = _make_box(
            f"VEH_Sill_Accent_{side}",
            (sx, -0.02, GROUND_CLEARANCE_M + 0.03),
            (0.022, 2.38, 0.024),
            chassis_root,
            collection,
            orange,
            bevel_m=0.002,
        )
    return parts
