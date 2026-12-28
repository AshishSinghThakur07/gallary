"""Restrained front LED headlights & rear signature tailbar (EI-16 / VR-21)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_headlights(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    glass = mats["MAT_LaboratoryGlass"]
    red = mats["MAT_EditorialRedAccent"]
    parts: Dict[str, bpy.types.Object] = {}
    for side, sx in (("L", -0.62), ("R", 0.62)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 1.98, 0.72))
        lamp = bpy.context.active_object
        lamp.name = f"VEH_Headlight_{side}"
        lamp.scale = (0.34, 0.08, 0.09)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        lamp.data.materials.append(glass)
        apply_micro_bevel(lamp, width_m=0.004, segments=2)
        ensure_clean_shading(lamp)
        lamp.parent = body_root
        for c in list(lamp.users_collection):
            c.objects.unlink(lamp)
        collection.objects.link(lamp)
        parts[f"head_{side}"] = lamp

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -2.01, 0.80))
    tail = bpy.context.active_object
    tail.name = "VEH_TailLightBar"
    tail.scale = (1.52, 0.05, 0.06)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    tail.data.materials.append(red)
    apply_micro_bevel(tail, width_m=0.004, segments=2)
    tail.parent = body_root
    for c in list(tail.users_collection):
        c.objects.unlink(tail)
    collection.objects.link(tail)
    parts["tailbar"] = tail
    return parts
