"""Warm Ivory exterior facade walls leaving front doorway bay open (EI-21)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_facade(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    ivory = build_all_realistic_materials()["MAT_ArchitecturalIvory"]
    specs = [
        ("RearWall", (0.0, 67.8, 4.5), (20.0, 0.35, 8.7)),
        ("SideWall_L", (-9.8, 61.0, 4.5), (0.35, 13.8, 8.7)),
        ("SideWall_R", (9.8, 61.0, 4.5), (0.35, 13.8, 8.7)),
        ("FrontWing_L", (-5.8, 54.2, 4.5), (7.6, 0.35, 8.7)),
        ("FrontWing_R", (5.8, 54.2, 4.5), (7.6, 0.35, 8.7)),
    ]
    walls: List[bpy.types.Object] = []
    for label, loc, scale in specs:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        w = bpy.context.active_object
        w.name = f"ARCH_{label}"
        w.scale = scale
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        w.data.materials.append(ivory)
        apply_micro_bevel(w, width_m=0.015, segments=2)
        w.parent = campus_root
        for c in list(w.users_collection):
            c.objects.unlink(w)
        collection.objects.link(w)
        walls.append(w)
    return walls
