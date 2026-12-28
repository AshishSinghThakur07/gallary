"""Three-floor slab stack & roof cornice parapet (EI-21)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.architecture_config import BUILDING_SPEC
from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_floor_system(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    ivory = build_all_realistic_materials()["MAT_ArchitecturalIvory"]
    slabs: List[bpy.types.Object] = []
    w = float(BUILDING_SPEC["width_x_m"])
    d = float(BUILDING_SPEC["depth_y_m"])
    fh = float(BUILDING_SPEC["floor_height_m"])
    for level in range(int(BUILDING_SPEC["floors"]) + 1):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 61.0, 0.15 + level * fh))
        slab = bpy.context.active_object
        slab.name = f"ARCH_FloorSlab_{level}"
        slab.scale = (w, d, 0.28)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        slab.data.materials.append(ivory)
        apply_micro_bevel(slab, width_m=0.015, segments=2)
        slab.parent = campus_root
        for c in list(slab.users_collection):
            c.objects.unlink(slab)
        collection.objects.link(slab)
        slabs.append(slab)
    return slabs
