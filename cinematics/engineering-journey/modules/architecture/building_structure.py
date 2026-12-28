"""Foundation plinth & modular structural columns (EI-21)."""

from __future__ import annotations

from typing import Dict, List

import bpy  # type: ignore[import-not-found]

from config.architecture_config import BUILDING_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_structure(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, object]:
    mats = build_all_realistic_materials()
    concrete = mats["MAT_Concrete"]
    navy = mats["MAT_IndustrialNavy"]
    w = float(BUILDING_SPEC["width_x_m"])
    d = float(BUILDING_SPEC["depth_y_m"])
    h = float(BUILDING_SPEC["total_height_m"])

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 61.0, 0.08))
    plinth = bpy.context.active_object
    plinth.name = "ARCH_Foundation_Plinth"
    plinth.scale = (w + 1.6, d + 2.4, 0.16)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    plinth.data.materials.append(concrete)
    apply_micro_bevel(plinth, width_m=0.02, segments=2)
    ensure_clean_shading(plinth)
    plinth.parent = campus_root
    for c in list(plinth.users_collection):
        c.objects.unlink(plinth)
    collection.objects.link(plinth)

    columns: List[bpy.types.Object] = []
    for cx in BUILDING_SPEC["column_xs"]:
        for cy in BUILDING_SPEC["column_ys"]:
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, h * 0.5 + 0.15))
            col_obj = bpy.context.active_object
            col_obj.name = f"ARCH_Column_{cx}_{cy}"
            col_obj.scale = (0.42, 0.42, h)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            col_obj.data.materials.append(navy)
            apply_micro_bevel(col_obj, width_m=0.015, segments=2)
            col_obj.parent = campus_root
            for c in list(col_obj.users_collection):
                c.objects.unlink(col_obj)
            collection.objects.link(col_obj)
            columns.append(col_obj)
    return {"plinth": plinth, "columns": columns}
