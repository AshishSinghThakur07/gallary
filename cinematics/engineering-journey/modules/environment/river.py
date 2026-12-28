"""Calm deep-blue river channel plane beneath bridge (EI-18)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.landscape_config import RIVER_SPEC
from realism.material_library import build_all_realistic_materials


def build_river(collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, float(RIVER_SPEC["center_y_m"]), float(RIVER_SPEC["water_surface_z_m"])))
    river = bpy.context.active_object
    river.name = "ENV_River_Surface"
    river.scale = (float(RIVER_SPEC["length_x_m"]), float(RIVER_SPEC["channel_width_y_m"]), 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    river.data.materials.append(build_all_realistic_materials()["MAT_RiverWater"])
    for c in list(river.users_collection):
        c.objects.unlink(river)
    collection.objects.link(river)
    return river
