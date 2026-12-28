"""Beveled rectangular solar panel structural frame & backing (EI-13)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.solar_config import PANEL_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_panel_frame(
    name: str,
    location: tuple[float, float, float],
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    mats = build_all_realistic_materials()
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    frame = bpy.context.active_object
    frame.name = name
    frame.scale = (
        float(PANEL_SPEC["panel_width_x_m"]),
        float(PANEL_SPEC["panel_length_y_m"]),
        float(PANEL_SPEC["frame_thickness_z_m"]),
    )
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    frame.data.materials.append(mats["MAT_BrushedAluminum"])
    apply_micro_bevel(frame, width_m=0.004, segments=2)
    ensure_clean_shading(frame)
    frame.parent = parent
    for col in list(frame.users_collection):
        col.objects.unlink(frame)
    collection.objects.link(frame)
    return frame
