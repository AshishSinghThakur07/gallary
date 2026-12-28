"""Five-segment progressive charge indicator bar (EI-14, local state only)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PACK_SIZE_XYZ, CHARGE_INDICATOR_SEGMENTS
from realism.material_library import build_all_realistic_materials


def build_battery_indicators(
    pack_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> List[bpy.types.Object]:
    mats = build_all_realistic_materials()
    dz = BATTERY_PACK_SIZE_XYZ[2]
    segs: List[bpy.types.Object] = []
    for i in range(CHARGE_INDICATOR_SEGMENTS):
        sx = -0.16 + i * 0.08
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, -0.34, dz * 0.5 + 0.018))
        seg = bpy.context.active_object
        seg.name = f"BAT_ChargeSegment_{i + 1}"
        seg.scale = (0.062, 0.032, 0.012)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        seg.data.materials.append(mats["MAT_StatusIndicator"])
        seg.parent = pack_root
        for col in list(seg.users_collection):
            col.objects.unlink(seg)
        collection.objects.link(seg)
        segs.append(seg)
    return segs
