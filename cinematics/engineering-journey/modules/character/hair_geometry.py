"""Neat sculpted dark hairstyle cap parented cleanly to head (EI-22)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import HEAD_RADIUS_M
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_hair_geometry(head_obj: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=HEAD_RADIUS_M * 1.03, location=(0.0, -0.015, 0.03))
    hair = bpy.context.active_object
    hair.name = "CHAR_Student_Hair"
    hair.scale = (0.90, 0.98, 0.85)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    hair.data.materials.append(build_all_realistic_materials()["MAT_BlackRubber"])
    ensure_clean_shading(hair)
    hair.parent = head_obj
    for c in list(hair.users_collection):
        c.objects.unlink(hair)
    collection.objects.link(hair)
    return hair
