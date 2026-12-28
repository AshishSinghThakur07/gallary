"""Simplified anatomical facial proxy features (EI-22, non-cartoon proportions)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import HEAD_RADIUS_M, HEIGHT_M
from modules.character.body_geometry import get_student_skin_material
from realism.geometry_refinement import ensure_clean_shading


def build_facial_geometry(parent: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=HEAD_RADIUS_M, location=(0.0, 0.0, HEIGHT_M - HEAD_RADIUS_M))
    head = bpy.context.active_object
    head.name = "CHAR_Student_Head"
    head.scale = (0.88, 0.96, 1.08)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    head.data.materials.append(get_student_skin_material())
    ensure_clean_shading(head)
    head.parent = parent
    for c in list(head.users_collection):
        c.objects.unlink(head)
    collection.objects.link(head)
    return head
