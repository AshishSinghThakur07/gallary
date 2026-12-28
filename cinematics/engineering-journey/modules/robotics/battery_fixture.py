"""Heavy-duty structural battery handling fixture frame (EI-15, zero tiny fingers)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PACK_SIZE_XYZ
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_battery_fixture_frame(
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    mats = build_all_realistic_materials()
    dx = BATTERY_PACK_SIZE_XYZ[0] + 0.08
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.06))
    frame = bpy.context.active_object
    frame.name = "ROBOT_BatteryFixture_Frame"
    frame.scale = (dx, 0.34, 0.06)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    frame.data.materials.append(mats["MAT_DarkSteel"])
    apply_micro_bevel(frame, width_m=0.004, segments=2)
    ensure_clean_shading(frame)
    frame.parent = parent
    for col in list(frame.users_collection):
        col.objects.unlink(frame)
    collection.objects.link(frame)
    return frame
