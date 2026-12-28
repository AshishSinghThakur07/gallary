"""Front/rear axle shafts & differential housings (EI-11)."""

from __future__ import annotations

import math
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import AXLE_Z, FRONT_AXLE_Y, REAR_AXLE_Y, TRACK_WIDTH_M
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_axle_system(
    chassis_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Create drive shafts and compact differential housings clearing engine/battery bays."""
    mats = build_all_realistic_materials()
    steel = mats["MAT_MachinedMetal"]
    dark_steel = mats["MAT_DarkSteel"]

    parts: Dict[str, bpy.types.Object] = {}
    for label, ay in (("Front", FRONT_AXLE_Y), ("Rear", REAR_AXLE_Y)):
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=0.026, depth=TRACK_WIDTH_M - 0.14, location=(0.0, ay, AXLE_Z), rotation=(0.0, math.pi * 0.5, 0.0)
        )
        shaft = bpy.context.active_object
        shaft.name = f"VEH_AxleShaft_{label}"
        shaft.data.materials.append(steel)
        ensure_clean_shading(shaft)
        shaft.parent = chassis_root
        for col in list(shaft.users_collection):
            col.objects.unlink(shaft)
        collection.objects.link(shaft)
        parts[f"shaft_{label}"] = shaft

        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=0.095, location=(0.0, ay, AXLE_Z))
        diff = bpy.context.active_object
        diff.name = f"VEH_Differential_{label}"
        diff.scale = (1.15, 0.92, 0.92)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        diff.data.materials.append(dark_steel)
        ensure_clean_shading(diff)
        diff.parent = chassis_root
        for col in list(diff.users_collection):
            col.objects.unlink(diff)
        collection.objects.link(diff)
        parts[f"diff_{label}"] = diff
    return parts
