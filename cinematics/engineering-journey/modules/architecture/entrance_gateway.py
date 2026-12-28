"""Prominent entrance canopy with restrained Signature Orange fascia line (EI-21)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_entrance_gateway(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 53.2, 3.05))
    canopy = bpy.context.active_object
    canopy.name = "ARCH_Entrance_Canopy"
    canopy.scale = (5.4, 2.8, 0.24)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    canopy.data.materials.append(mats["MAT_IndustrialNavy"])
    apply_micro_bevel(canopy, width_m=0.015, segments=2)
    canopy.parent = campus_root
    for c in list(canopy.users_collection):
        c.objects.unlink(canopy)
    collection.objects.link(canopy)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 51.78, 3.05))
    accent = bpy.context.active_object
    accent.name = "ARCH_Entrance_FasciaAccent"
    accent.scale = (5.44, 0.08, 0.08)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    accent.data.materials.append(mats["MAT_SignatureOrange"])
    accent.parent = canopy
    for c in list(accent.users_collection):
        c.objects.unlink(accent)
    collection.objects.link(accent)
    return {"canopy": canopy, "fascia_accent": accent}
