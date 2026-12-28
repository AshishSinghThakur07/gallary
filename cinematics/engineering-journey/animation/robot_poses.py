"""Pure-Python pose clamping, lookup & forward-kinematics solver (no `bpy` required)."""

from __future__ import annotations

import math
from typing import Tuple

from config.robotics_config import (
    FOREARM_LEN_M,
    JOINT_LIMITS,
    RAIL_Y,
    ROBOT_POSES,
    SHOULDER_HEIGHT_Z,
    UPPER_ARM_LEN_M,
    WRIST_TO_TOOL_LEN_M,
    RobotPose,
)


def clamp_joint(joint_name: str, value: float) -> float:
    lo, hi = JOINT_LIMITS[joint_name]
    return max(lo, min(hi, value))


def get_pose(name: str) -> RobotPose:
    if name not in ROBOT_POSES:
        raise KeyError(f"Unknown robot pose: {name!r}")
    return ROBOT_POSES[name]


def solve_fk_tool_tip(pose: RobotPose) -> Tuple[float, float, float]:
    """Compute approximate world-space (X, Y, Z) tool flange tip from FK joint angles."""
    s = clamp_joint("shoulder_pitch", pose.shoulder_pitch)
    e = clamp_joint("elbow_pitch", pose.elbow_pitch)
    w = clamp_joint("wrist_pitch", pose.wrist_pitch)
    yaw = clamp_joint("base_yaw", pose.base_yaw)
    slide_x = clamp_joint("base_slide_x", pose.base_slide_x)

    # Radial outreach & elevation inside the arm's local vertical plane
    r = (
        UPPER_ARM_LEN_M * math.sin(s)
        + FOREARM_LEN_M * math.sin(s + e)
        + WRIST_TO_TOOL_LEN_M * math.sin(s + e + w)
    )
    z = (
        SHOULDER_HEIGHT_Z
        + UPPER_ARM_LEN_M * math.cos(s)
        + FOREARM_LEN_M * math.cos(s + e)
        + WRIST_TO_TOOL_LEN_M * math.cos(s + e + w)
    )
    wx = slide_x + r * math.cos(yaw)
    wy = RAIL_Y + r * math.sin(yaw)
    return (round(wx, 4), round(wy, 4), round(z, 4))
