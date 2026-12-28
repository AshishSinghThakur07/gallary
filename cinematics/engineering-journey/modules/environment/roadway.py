"""Continuous asphalt roadway approaching & departing bridge span (EI-18)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.landscape_config import ROAD_APPROACH_RANGE_Y, ROAD_CAMPUS_RANGE_Y, ROAD_WIDTH_M
from realism.material_library import build_all_realistic_materials


def build_roadway(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    asphalt = build_all_realistic_materials()["MAT_RoadAsphalt"]
    roads: Dict[str, bpy.types.Object] = {}
    for label, (y0, y1) in (("Approach", ROAD_APPROACH_RANGE_Y), ("Campus", ROAD_CAMPUS_RANGE_Y)):
        cy = (y0 + y1) * 0.5
        ly = y1 - y0
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, cy, -0.02))
        obj = bpy.context.active_object
        obj.name = f"ENV_Road_{label}"
        obj.scale = (ROAD_WIDTH_M, ly, 0.04)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj.data.materials.append(asphalt)
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        collection.objects.link(obj)
        roads[label] = obj
    return roads
