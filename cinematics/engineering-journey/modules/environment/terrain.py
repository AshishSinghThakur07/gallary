"""Controlled miniature landscape ground flanking river banks (EI-18)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_terrain(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mat = build_all_realistic_materials()["MAT_TerrainBase"]
    banks: Dict[str, bpy.types.Object] = {}
    for label, cy, ly in (("South", 12.0, 18.0), ("North", 52.0, 20.0)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, cy, -0.35))
        obj = bpy.context.active_object
        obj.name = f"ENV_Terrain_{label}"
        obj.scale = (72.0, ly, 0.70)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(mat)
        ensure_clean_shading(obj)
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        collection.objects.link(obj)
        banks[label] = obj
    return banks
