"""Unified EI-16 body shell, doors, glass, RHD interior, dashboard & lighting composer."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from modules.vehicle.dashboard import build_dashboard
from modules.vehicle.door_system import build_door_system
from modules.vehicle.front_body import build_front_body
from modules.vehicle.headlights import build_headlights
from modules.vehicle.interior import build_interior
from modules.vehicle.rear_body import build_rear_body
from modules.vehicle.vehicle_sensors import build_vehicle_sensors
from modules.vehicle.window_system import build_window_system


def build_complete_body_shell(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, object]:
    return {
        "front": build_front_body(body_root, collection),
        "rear": build_rear_body(body_root, collection),
        "doors": build_door_system(body_root, collection),
        "windows": build_window_system(body_root, collection),
        "interior": build_interior(body_root, collection),
        "dashboard": build_dashboard(body_root, collection),
        "lights": build_headlights(body_root, collection),
        "sensors": build_vehicle_sensors(body_root, collection),
    }
