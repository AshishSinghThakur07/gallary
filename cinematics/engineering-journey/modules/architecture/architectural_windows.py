"""Transmissive architectural glazing ribbons keeping interior visibility (EI-21 / VR-21)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_architectural_windows(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    glass = build_all_realistic_materials()["MAT_AutomotiveGlass"]
    wins: List[bpy.types.Object] = []
    for side, sx in (("L", -5.8), ("R", 5.8)):
        for floor_i, fz in enumerate((4.3, 7.2)):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 53.98, fz))
            w = bpy.context.active_object
            w.name = f"ARCH_Window_{side}_F{floor_i + 2}"
            w.scale = (6.4, 0.04, 1.85)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            w.data.materials.append(glass)
            w.parent = campus_root
            for c in list(w.users_collection):
                c.objects.unlink(w)
            collection.objects.link(w)
            wins.append(w)
    return wins
