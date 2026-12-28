"""Industrial graphite battery enclosure with beveled lid & lift lugs (EI-14)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PACK_SIZE_XYZ
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_battery_enclosure(
    pack_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    dx, dy, dz = BATTERY_PACK_SIZE_XYZ

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.02))
    tray = bpy.context.active_object
    tray.name = "BAT_Enclosure_Tray"
    tray.scale = (dx, dy, dz * 0.82)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    tray.data.materials.append(mats["MAT_BatteryHousing"])
    apply_micro_bevel(tray, width_m=0.006, segments=2)
    ensure_clean_shading(tray)
    tray.parent = pack_root
    for col in list(tray.users_collection):
        col.objects.unlink(tray)
    collection.objects.link(tray)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, dz * 0.42))
    lid = bpy.context.active_object
    lid.name = "BAT_Enclosure_Lid"
    lid.scale = (dx + 0.01, dy + 0.01, 0.036)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    lid.data.materials.append(mats["MAT_ArchitecturalIvory"])
    apply_micro_bevel(lid, width_m=0.005, segments=2)
    ensure_clean_shading(lid)
    lid.parent = pack_root
    for col in list(lid.users_collection):
        col.objects.unlink(lid)
    collection.objects.link(lid)
    return {"tray": tray, "lid": lid}
