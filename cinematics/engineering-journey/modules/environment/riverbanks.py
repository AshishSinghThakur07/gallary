"""Sloped riverbank retaining walls connecting landscape to water channel (EI-18)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_riverbanks(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mat = build_all_realistic_materials()["MAT_Concrete"]
    banks: Dict[str, bpy.types.Object] = {}
    for label, by, rot_x in (("South", 21.8, -0.42), ("North", 40.2, 0.42)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, by, -0.78), rotation=(rot_x, 0.0, 0.0))
        obj = bpy.context.active_object
        obj.name = f"ENV_RiverBank_{label}"
        obj.scale = (72.0, 2.8, 0.55)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(mat)
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        collection.objects.link(obj)
        banks[label] = obj
    return banks
