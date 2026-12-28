"""Authoritative VEHICLE_ROOT hierarchy & bay anchor empties (EI-11)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import (
    BATTERY_BAY_CENTER_LOCAL,
    ENGINE_BAY_CENTER_LOCAL,
    FRONT_AXLE_Y,
    REAR_AXLE_Y,
    AXLE_Z,
)


def _make_empty(
    name: str,
    location: tuple[float, float, float],
    parent: bpy.types.Object | None,
    collection: bpy.types.Collection,
    size: float = 0.25,
) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "ARROWS"
    obj.empty_display_size = size
    obj.location = location
    if parent is not None:
        obj.parent = parent
    collection.objects.link(obj)
    return obj


def build_vehicle_anchors(
    vehicle_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Create all reusable anchors for EI-12..EI-17 drivetrain, battery, driver & camera."""
    nodes = {
        "ENGINE_BAY": _make_empty("ENGINE_BAY", ENGINE_BAY_CENTER_LOCAL, vehicle_root, collection, 0.24),
        "BATTERY_BAY": _make_empty("BATTERY_BAY", BATTERY_BAY_CENTER_LOCAL, vehicle_root, collection, 0.24),
        "FRONT_SUSPENSION": _make_empty("FRONT_SUSPENSION", (0.0, FRONT_AXLE_Y, AXLE_Z), vehicle_root, collection, 0.22),
        "REAR_SUSPENSION": _make_empty("REAR_SUSPENSION", (0.0, REAR_AXLE_Y, AXLE_Z), vehicle_root, collection, 0.22),
        "MOTOR_ANCHOR": _make_empty("MOTOR_ANCHOR", (-0.28, 1.15, 0.44), vehicle_root, collection, 0.16),
        "ENGINE_ANCHOR": _make_empty("ENGINE_ANCHOR", ENGINE_BAY_CENTER_LOCAL, vehicle_root, collection, 0.18),
        "BATTERY_ANCHOR": _make_empty("BATTERY_ANCHOR", BATTERY_BAY_CENTER_LOCAL, vehicle_root, collection, 0.18),
        # Right-hand-drive (Indian institutional context; travel +Y -> right is +X)
        "DRIVER_ANCHOR": _make_empty("DRIVER_ANCHOR", (0.36, -0.05, 0.56), vehicle_root, collection, 0.20),
        "CAMERA_TARGETS": _make_empty("CAMERA_TARGETS", (0.0, 0.20, 0.72), vehicle_root, collection, 0.18),
    }
    return nodes
