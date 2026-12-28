"""Dedicated concrete pedestrian walkway linking RHD car exit -> doorway (EI-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_pedestrian_path(campus_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(1.15, 52.6, 0.02))
    walk = bpy.context.active_object
    walk.name = "ARCH_Pedestrian_Walkway"
    walk.scale = (2.4, 3.6, 0.04)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    walk.data.materials.append(build_all_realistic_materials()["MAT_RoadMarking"])
    walk.parent = campus_root
    for c in list(walk.users_collection):
        c.objects.unlink(walk)
    collection.objects.link(walk)
    return walk
