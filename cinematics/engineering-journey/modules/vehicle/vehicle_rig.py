"""Non-cyclic VEHICLE_PATH_CONTROL driving hierarchy wrapper (EI-17)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]


def build_vehicle_rig(vehicle_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    path_ctrl = bpy.data.objects.new("VEHICLE_PATH_CONTROL", None)
    path_ctrl.empty_display_type = "ARROWS"
    path_ctrl.empty_display_size = 0.8
    path_ctrl.location = tuple(vehicle_root.location)
    collection.objects.link(path_ctrl)
    vehicle_root.parent = path_ctrl
    vehicle_root.location = (0.0, 0.0, 0.0)
    return {"path_control": path_ctrl, "vehicle_root": vehicle_root}
