"""Authoritative EI-15 robotic battery transfer, latch & activation config (zero `bpy`)."""

from __future__ import annotations

from typing import Dict, Tuple

from config.battery_config import BATTERY_INSTALL_WORLD, BATTERY_PICKUP_WORLD
from config.robotics_config import ROBOT_POSES

Vec3 = Tuple[float, float, float]

BATTERY_TRANSFER_WINDOWS: Dict[str, Tuple[int, int]] = {
    "charge_complete_disconnect": (190, 201),
    "robot_approach_attach": (196, 207),
    "battery_lift": (205, 217),
    "horizontal_transfer": (213, 228),
    "align_and_install": (225, 236),
    "release_and_retract": (233, 245),
    "electrical_activation_handoff": (240, 250),
}

# Canonical EI-07 poses reused verbatim (zero duplicate robot rig)
BATTERY_POSE_SEQUENCE: Tuple[str, ...] = (
    "BATTERY_APPROACH",
    "BATTERY_GRIP",
    "BATTERY_LIFT",
    "BATTERY_TRANSFER",
    "BATTERY_INSTALL",
    "RETRACT",
    "FINAL_REST",
)

# Single-owner battery transform ledger (zero fighting timelines!)
BATTERY_OWNERSHIP_LEDGER: Tuple[Tuple[str, int, int], ...] = (
    ("charging_station_dock", 1, 206),
    ("robot_tool_c_child_of", 207, 235),
    ("VEHICLE_ROOT", 236, 540),
)

# Electrical activation pulse path: installed battery -> controller -> future dashboard
ACTIVATION_PULSE_WAYPOINTS: Tuple[Vec3, ...] = (
    (0.0, BATTERY_INSTALL_WORLD[1] + 0.44, BATTERY_INSTALL_WORLD[2]),
    (0.0, -0.05, 0.56),
    (0.0, 0.42, 0.84),
)

BATTERY_TRANSFER_CONTRACT: Dict[str, object] = {
    "tool_id": "TOOL_C_BATTERY_FIXTURE",
    "pickup_world": BATTERY_PICKUP_WORLD,
    "install_world": BATTERY_INSTALL_WORLD,
    "grip_frame": 207,
    "release_frame": 236,
    "disconnect_frame": 195,
    "uses_existing_robot_poses": all(p in ROBOT_POSES for p in BATTERY_POSE_SEQUENCE),
    "battery_bay_accessible_until_ei16": True,
}
