"""Concrete river pile-caps & foundation piers beneath bridge towers (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import TOWER_LEG_OFFSET_X_M, TOWER_Y_POSITIONS
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_bridge_foundations(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    concrete = build_all_realistic_materials()["MAT_Concrete"]
    objs: List[bpy.types.Object] = []
    for ti, ty in enumerate(TOWER_Y_POSITIONS):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, ty, -1.05))
        cap = bpy.context.active_object
        cap.name = f"BRG_FoundationCap_{ti + 1}"
        cap.scale = (TOWER_LEG_OFFSET_X_M * 2.0 + 1.8, 2.2, 1.8)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        cap.data.materials.append(concrete)
        apply_micro_bevel(cap, width_m=0.025, segments=2)
        ensure_clean_shading(cap)
        cap.parent = bridge_root
        for c in list(cap.users_collection):
            c.objects.unlink(cap)
        collection.objects.link(cap)
        objs.append(cap)
    return objs
