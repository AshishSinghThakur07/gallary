"""VEHICLE_ROOT master hierarchy constructor (EI-11)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.shot_config import SCENE_ANCHORS
from modules.vehicle.vehicle_anchors import build_vehicle_anchors


def create_vehicle_root(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    """Create world-grounded VEHICLE_ROOT at X=0, Y=0, Z=0 aligned to +Y travel."""
    cx, cy, _ = SCENE_ANCHORS["VEHICLE_CHASSIS_CENTER"]
    vehicle_root = bpy.data.objects.new("VEHICLE_ROOT", None)
    vehicle_root.empty_display_type = "PLAIN_AXES"
    vehicle_root.empty_display_size = 0.65
    vehicle_root.location = (cx, cy, 0.0)
    collection.objects.link(vehicle_root)

    body_root = bpy.data.objects.new("BODY_ROOT", None)
    body_root.parent = vehicle_root
    collection.objects.link(body_root)

    chassis_root = bpy.data.objects.new("CHASSIS_ROOT", None)
    chassis_root.parent = vehicle_root
    collection.objects.link(chassis_root)

    nodes: Dict[str, bpy.types.Object] = {
        "VEHICLE_ROOT": vehicle_root,
        "BODY_ROOT": body_root,
        "CHASSIS_ROOT": chassis_root,
    }
    nodes.update(build_vehicle_anchors(vehicle_root, collection))
    return nodes
