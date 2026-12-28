"""Restrained instanced architectural-model trees clearing roadway & sightlines (EI-18)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.landscape_config import TREE_POSITIONS_XYZ
from realism.material_library import build_all_realistic_materials


def build_vegetation(collection: bpy.types.Collection) -> List[bpy.types.Object]:
    mats = build_all_realistic_materials()
    created: List[bpy.types.Object] = []
    for i, (tx, ty, tz) in enumerate(TREE_POSITIONS_XYZ):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.14, depth=1.6, location=(tx, ty, tz + 0.8))
        trunk = bpy.context.active_object
        trunk.name = f"ENV_TreeTrunk_{i + 1}"
        trunk.data.materials.append(mats["MAT_DarkSteel"])
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.05, location=(tx, ty, tz + 2.15))
        crown = bpy.context.active_object
        crown.name = f"ENV_TreeCrown_{i + 1}"
        crown.data.materials.append(mats["MAT_VegetationSubtle"])
        crown.parent = trunk
        for o in (trunk, crown):
            for c in list(o.users_collection):
                c.objects.unlink(o)
            collection.objects.link(o)
        created.append(trunk)
    return created
