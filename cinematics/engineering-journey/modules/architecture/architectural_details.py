"""Architectural mullions & rooftop parapet accents (EI-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_architectural_details(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 54.1, 8.95))
    parapet = bpy.context.active_object
    parapet.name = "ARCH_Roof_ParapetAccent"
    parapet.scale = (20.1, 0.18, 0.24)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    parapet.data.materials.append(build_all_realistic_materials()["MAT_IndustrialNavy"])
    parapet.parent = campus_root
    for c in list(parapet.users_collection):
        c.objects.unlink(parapet)
    collection.objects.link(parapet)
    return parapet
