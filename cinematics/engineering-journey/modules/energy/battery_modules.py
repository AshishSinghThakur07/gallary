"""Repeated simplified modular cell groups for exploded educational reveal (EI-14)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.battery_config import MODULE_GROUP_SIZE_XYZ
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_battery_modules(
    pack_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> List[bpy.types.Object]:
    mats = build_all_realistic_materials()
    mx, my, mz = MODULE_GROUP_SIZE_XYZ
    modules: List[bpy.types.Object] = []
    for row in range(4):
        for col_i in range(2):
            cx = -0.165 + col_i * 0.33
            cy = -0.32 + row * 0.215
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.01))
            mod = bpy.context.active_object
            mod.name = f"BAT_Module_{row}_{col_i}"
            mod.scale = (mx, my, mz)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            mod.data.materials.append(mats["MAT_DarkSteel"])
            apply_micro_bevel(mod, width_m=0.004, segments=2)
            ensure_clean_shading(mod)
            mod.parent = pack_root
            for col in list(mod.users_collection):
                col.objects.unlink(mod)
            collection.objects.link(mod)
            modules.append(mod)
    return modules
