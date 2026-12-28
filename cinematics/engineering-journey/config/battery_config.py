"""Declarative modular battery pack & charging station config (EI-14, zero `bpy`).

Illustrative cinematic model ONLY — NOT a buildable high-voltage design.
Dimensions match EI-05 PROXY_BATTERY (0.68, 0.92, 0.24) fitting inside EI-11
BATTERY_BAY_CLEARANCE_XYZ (0.82, 1.06, 0.30) with clean robotic lifting margin.
"""

from __future__ import annotations

from typing import Dict, Tuple

from config.shot_config import SCENE_ANCHORS
from config.vehicle_config import BATTERY_BAY_CENTER_LOCAL

Vec3 = Tuple[float, float, float]

BATTERY_PACK_SIZE_XYZ: Vec3 = (0.68, 0.92, 0.24)
BATTERY_PICKUP_WORLD: Vec3 = SCENE_ANCHORS["BATTERY_CHARGING_STATION"]   # (3.2, 0.6, 0.72)
BATTERY_INSTALL_WORLD: Vec3 = BATTERY_BAY_CENTER_LOCAL                   # (0.0, -0.55, 0.42)

# Simplified educational module groups (4 rows x 2 cols, NOT cell-by-cell manufacturing CAD)
MODULE_GROUP_COUNT: int = 8
MODULE_GROUP_SIZE_XYZ: Vec3 = (0.28, 0.19, 0.13)
CHARGE_INDICATOR_SEGMENTS: int = 5

# Strictly local animation states — NEVER bound to website loading progress
CHARGE_STATES: Tuple[str, ...] = (
    "EMPTY_PRESENTATION",
    "CHARGING",
    "PARTIAL_CHARGE",
    "CHARGED",
    "DISCONNECTED",
    "READY_FOR_PICKUP",
)

BATTERY_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "enclosure_and_modules": (165, 179),
    "charging_progression": (174, 187),
    "full_charge_hold": (184, 195),
    "connector_disconnect": (190, 195),
}

# Formal EI-15 pickup contract
BATTERY_HANDOFF_CONTRACT: Dict[str, object] = {
    "root_object_name": "BATTERY_PACK_ROOT",
    "pickup_world": BATTERY_PICKUP_WORLD,
    "install_world": BATTERY_INSTALL_WORLD,
    "payload_bounds_xyz_m": BATTERY_PACK_SIZE_XYZ,
    "fixture_offset_z_m": 0.16,
    "disconnect_complete_frame": 195,
    "pickup_allowed_from_frame": 196,
}
