"""Z-offset warm-ivory lane & edge road markings (EI-18, zero z-fighting)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.landscape_config import MARKING_OFFSET_Z_M, ROAD_APPROACH_RANGE_Y, ROAD_CAMPUS_RANGE_Y, ROAD_WIDTH_M
from realism.material_library import build_all_realistic_materials


def build_road_markings(collection: bpy.types.Collection) -> List[bpy.types.Object]:
    mat = build_all_realistic_materials()["MAT_RoadMarking"]
    created: List[bpy.types.Object] = []
    for label, (y0, y1) in (("Approach", ROAD_APPROACH_RANGE_Y), ("Campus", ROAD_CAMPUS_RANGE_Y)):
        cy = (y0 + y1) * 0.5
        ly = y1 - y0
        for edge, ex in (("Center", 0.0), ("EdgeL", -ROAD_WIDTH_M * 0.44), ("EdgeR", ROAD_WIDTH_M * 0.44)):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(ex, cy, MARKING_OFFSET_Z_M))
            stripe = bpy.context.active_object
            stripe.name = f"ENV_Marking_{label}_{edge}"
            stripe.scale = (0.10, ly, 0.008)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            stripe.data.materials.append(mat)
            for c in list(stripe.users_collection):
                c.objects.unlink(stripe)
            collection.objects.link(stripe)
            created.append(stripe)
    return created
