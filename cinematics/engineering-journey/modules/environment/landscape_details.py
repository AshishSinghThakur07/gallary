"""Minimal roadside curb & bollard details (EI-18)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.landscape_config import ROAD_WIDTH_M
from realism.material_library import build_all_realistic_materials


def build_landscape_details(collection: bpy.types.Collection) -> List[bpy.types.Object]:
    mat = build_all_realistic_materials()["MAT_Concrete"]
    curbs: List[bpy.types.Object] = []
    for side, sx in (("L", -ROAD_WIDTH_M * 0.5 - 0.16), ("R", ROAD_WIDTH_M * 0.5 + 0.16)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 12.0, 0.08))
        curb = bpy.context.active_object
        curb.name = f"ENV_Curb_Approach_{side}"
        curb.scale = (0.32, 16.0, 0.16)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        curb.data.materials.append(mat)
        for c in list(curb.users_collection):
            c.objects.unlink(curb)
        collection.objects.link(curb)
        curbs.append(curb)
    return curbs
