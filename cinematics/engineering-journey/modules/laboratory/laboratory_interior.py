"""Clean Warm Ivory modern educational research laboratory shell (EI-24)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_ROOM_SPEC
from realism.material_library import build_all_realistic_materials


def build_laboratory_interior(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    ivory = build_all_realistic_materials()["MAT_ArchitecturalIvory"]
    w = float(LAB_ROOM_SPEC["width_x_m"])
    d = float(LAB_ROOM_SPEC["depth_y_m"])
    fz = float(LAB_ROOM_SPEC["floor_z_m"])

    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 57.5, fz))
    floor = bpy.context.active_object
    floor.name = "LAB_Floor"
    floor.scale = (w, d, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    floor.data.materials.append(ivory)
    floor.parent = lab_root

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 61.0, fz + 1.9))
    wall = bpy.context.active_object
    wall.name = "LAB_RearWall"
    wall.scale = (w, 0.2, 3.8)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    wall.data.materials.append(ivory)
    wall.parent = lab_root

    for o in (floor, wall):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        collection.objects.link(o)
    return {"floor": floor, "rear_wall": wall}
