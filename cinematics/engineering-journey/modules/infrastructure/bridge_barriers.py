"""Protective concrete parapets & restrained expansion joints (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import BRIDGE_DECK_WIDTH_X_M, BRIDGE_SPAN_Y_RANGE
from realism.material_library import build_all_realistic_materials


def build_bridge_barriers(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    concrete = build_all_realistic_materials()["MAT_ArchitecturalIvory"]
    y0, y1 = BRIDGE_SPAN_Y_RANGE
    cy = (y0 + y1) * 0.5
    ly = y1 - y0
    objs: List[bpy.types.Object] = []
    for side, sx in (("L", -BRIDGE_DECK_WIDTH_X_M * 0.5 - 0.12), ("R", BRIDGE_DECK_WIDTH_X_M * 0.5 + 0.12)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, cy, 0.88))
        bar = bpy.context.active_object
        bar.name = f"BRG_Barrier_{side}"
        bar.scale = (0.24, ly, 0.68)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bar.data.materials.append(concrete)
        bar.parent = bridge_root
        for c in list(bar.users_collection):
            c.objects.unlink(bar)
        collection.objects.link(bar)
        objs.append(bar)
    return objs
