"""Independent front-wheel steering pivot controls (EI-17)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]


def build_steering_rig(vehicle_nodes: Dict[str, bpy.types.Object], collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    steers: Dict[str, bpy.types.Object] = {}
    for w_name in ("WHEEL_FL", "WHEEL_FR"):
        wheel = vehicle_nodes.get(w_name)
        if wheel is None:
            continue
        steer = bpy.data.objects.new(f"STEER_{w_name}", None)
        steer.empty_display_type = "CIRCLE"
        steer.empty_display_size = 0.20
        steer.location = tuple(wheel.location)
        steer.parent = vehicle_nodes["VEHICLE_ROOT"]
        collection.objects.link(steer)
        wheel.parent = steer
        wheel.location = (0.0, 0.0, 0.0)
        steers[w_name] = steer
    return steers
