"""Declarative articulated industrial robot specs, 15 named poses & tool contracts.

Kinematic architecture uses a precision linear base rail (`X = -2.8..+2.0 m` at `Y = -0.8 m`)
so a single consistent robotic arm physically reaches ALL EI-05 anchors:
  - ENGINE_ASSEMBLY_CENTER (-4.2, -1.6, 1.05) -> 1.79 m from X=-2.6
  - ENGINE_INSTALL_TARGET  ( 0.0,  1.15, 0.62) -> 3.25 m from X=-2.6
  - BATTERY_CHARGING_STATION (3.2, 0.6, 0.72)  -> 2.28 m from X=+1.4
  - BATTERY_INSTALL_TARGET   (0.0, -0.55, 0.42) -> 1.42 m from X=+1.4

Visual cinematic animation rig — not a physical robot controller or safety certificate.
Zero `bpy` imports so standalone Python FK checks run offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

# Metric link dimensions (meters)
RAIL_Y: float = -0.80
RAIL_X_MIN: float = -2.80
RAIL_X_MAX: float = 2.00
RAIL_LENGTH_X: float = RAIL_X_MAX - RAIL_X_MIN + 1.20
RAIL_HEIGHT_Z: float = 0.14

BASE_HEIGHT_Z: float = 0.30
TURRET_HEIGHT_Z: float = 0.42
SHOULDER_HEIGHT_Z: float = RAIL_HEIGHT_Z + BASE_HEIGHT_Z + TURRET_HEIGHT_Z  # 0.86 m
UPPER_ARM_LEN_M: float = 1.85
FOREARM_LEN_M: float = 1.65
WRIST_TO_TOOL_LEN_M: float = 0.34
MAX_ARM_REACH_M: float = UPPER_ARM_LEN_M + FOREARM_LEN_M + WRIST_TO_TOOL_LEN_M  # 3.84 m

# Joint angle limits (radians)
JOINT_LIMITS: Dict[str, Tuple[float, float]] = {
    "base_slide_x": (RAIL_X_MIN, RAIL_X_MAX),
    "base_yaw": (-3.1416, 3.1416),
    "shoulder_pitch": (-1.35, 1.35),
    "elbow_pitch": (-2.60, 2.60),
    "wrist_roll": (-3.1416, 3.1416),
    "wrist_pitch": (-1.90, 1.90),
    "gripper_open": (0.0, 1.0),
}

TOOL_IDS: Tuple[str, ...] = (
    "TOOL_A_PRECISION",
    "TOOL_B_ENGINE_FIXTURE",
    "TOOL_C_BATTERY_FIXTURE",
)


@dataclass(frozen=True)
class RobotPose:
    name: str
    base_slide_x: float
    base_yaw: float
    shoulder_pitch: float
    elbow_pitch: float
    wrist_roll: float
    wrist_pitch: float
    gripper_open: float
    active_tool: str
    load_class: str  # "unloaded" | "heavy"


# All 15 canonical named poses solved analytically via 2-link IK (tool pointing -Z)
ROBOT_POSES: Dict[str, RobotPose] = {
    "REST": RobotPose("REST", -2.60, 0.00, -0.35, 1.95, 0.00, 1.54, 0.25, "TOOL_A_PRECISION", "unloaded"),
    "ACTIVATION": RobotPose("ACTIVATION", -2.60, 0.35, -0.20, 1.75, 0.00, 1.59, 0.65, "TOOL_A_PRECISION", "unloaded"),
    "READY": RobotPose("READY", -2.60, -2.678, 0.118, 1.765, 0.00, 1.258, 0.90, "TOOL_A_PRECISION", "unloaded"),
    "ENGINE_COMPONENT_APPROACH": RobotPose("ENGINE_COMPONENT_APPROACH", -2.60, -2.678, 0.199, 1.902, 0.00, 1.041, 0.95, "TOOL_A_PRECISION", "unloaded"),
    "ENGINE_COMPONENT_GRIP": RobotPose("ENGINE_COMPONENT_GRIP", -2.60, -2.678, 0.308, 1.994, 0.00, 0.839, 0.22, "TOOL_A_PRECISION", "unloaded"),
    "ENGINE_LIFT": RobotPose("ENGINE_LIFT", -2.60, -2.678, 0.091, 1.670, 0.00, 1.380, 0.20, "TOOL_B_ENGINE_FIXTURE", "heavy"),
    "ENGINE_TRANSFER": RobotPose("ENGINE_TRANSFER", -2.00, 1.391, -0.288, 1.946, 0.00, 1.484, 0.20, "TOOL_B_ENGINE_FIXTURE", "heavy"),
    "ENGINE_INSTALL": RobotPose("ENGINE_INSTALL", -1.40, 0.948, 0.618, 1.587, 0.00, 0.936, 0.85, "TOOL_B_ENGINE_FIXTURE", "heavy"),
    "BATTERY_APPROACH": RobotPose("BATTERY_APPROACH", 1.40, 0.661, 0.449, 1.584, 0.00, 1.108, 0.95, "TOOL_C_BATTERY_FIXTURE", "unloaded"),
    "BATTERY_GRIP": RobotPose("BATTERY_GRIP", 1.40, 0.661, 0.598, 1.694, 0.00, 0.850, 0.24, "TOOL_C_BATTERY_FIXTURE", "unloaded"),
    "BATTERY_LIFT": RobotPose("BATTERY_LIFT", 1.40, 0.661, 0.375, 1.435, 0.00, 1.331, 0.24, "TOOL_C_BATTERY_FIXTURE", "heavy"),
    "BATTERY_TRANSFER": RobotPose("BATTERY_TRANSFER", 1.15, 1.228, -0.506, 2.191, 0.00, 1.456, 0.24, "TOOL_C_BATTERY_FIXTURE", "heavy"),
    "BATTERY_INSTALL": RobotPose("BATTERY_INSTALL", 1.00, 2.897, 0.176, 2.523, 0.00, 0.442, 0.88, "TOOL_C_BATTERY_FIXTURE", "heavy"),
    "RETRACT": RobotPose("RETRACT", 1.00, 2.356, -0.437, 2.158, 0.00, 1.421, 0.65, "TOOL_C_BATTERY_FIXTURE", "unloaded"),
    "FINAL_REST": RobotPose("FINAL_REST", 1.40, 0.00, -0.35, 1.95, 0.00, 1.54, 0.25, "TOOL_A_PRECISION", "unloaded"),
}

# Formal EI-05 model integration contract
ROBOTICS_CONTRACT: Dict[str, object] = {
    "root_object_name": "ROBOT_ROOT",
    "primary_anchor_id": "ROBOT_BASE",
    "focus_target_name": "TOOL_FLANGE",
    "bounding_dimensions_xyz_m": (RAIL_LENGTH_X, 1.20, 3.40),
    "mechanical_animation_range": (30, 240),
    "visibility_interval": (1, 285),
    "attachment_points": {
        "controller_cable_in": "ELEC_Robot_Controller",
        "tool_flange": "TOOL_FLANGE",
        "gripper_root": "GRIPPER_ROOT",
    },
}

PREVIEW_POSES: Tuple[str, ...] = (
    "REST",
    "ACTIVATION",
    "READY",
    "ENGINE_COMPONENT_GRIP",
    "ENGINE_LIFT",
    "BATTERY_LIFT",
    "RETRACT",
)
