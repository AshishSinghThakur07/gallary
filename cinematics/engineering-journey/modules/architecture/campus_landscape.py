"""Minimalist campus courtyard planters & shade accents keeping path clear (EI-21)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_campus_landscape(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    mats = build_all_realistic_materials()
    created: List[bpy.types.Object] = []
    for side, sx in (("L", -4.8), ("R", 4.8)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 51.4, 0.25))
        box = bpy.context.active_object
        box.name = f"ARCH_Planter_{side}"
        box.scale = (2.6, 1.4, 0.50)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        box.data.materials.append(mats["MAT_Concrete"])
        box.parent = campus_root
        for c in list(box.users_collection):
            c.objects.unlink(box)
        collection.objects.link(box)
        created.append(box)
    return created
