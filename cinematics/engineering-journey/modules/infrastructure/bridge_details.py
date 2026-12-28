"""Expansion joint trims & subtle center divider lines on bridge deck (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import BRIDGE_DECK_WIDTH_X_M, BRIDGE_SPAN_Y_RANGE
from realism.material_library import build_all_realistic_materials


def build_bridge_details(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    steel = build_all_realistic_materials()["MAT_DarkSteel"]
    objs: List[bpy.types.Object] = []
    for label, jy in (("Entry", BRIDGE_SPAN_Y_RANGE[0]), ("Exit", BRIDGE_SPAN_Y_RANGE[1])):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, jy, 0.405))
        joint = bpy.context.active_object
        joint.name = f"BRG_ExpansionJoint_{label}"
        joint.scale = (BRIDGE_DECK_WIDTH_X_M, 0.16, 0.02)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        joint.data.materials.append(steel)
        joint.parent = bridge_root
        for c in list(joint.users_collection):
            c.objects.unlink(joint)
        collection.objects.link(joint)
        objs.append(joint)
    return objs
