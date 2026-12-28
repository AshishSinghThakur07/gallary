"""Authoritative original student character proportions & pose specs (EI-22, zero `bpy`).

Original fictional adult engineering student (~20-24 yrs, natural Indian appearance).
Zero real-person likeness, zero fabricated personal ID details, zero brand logos.
"""

from __future__ import annotations

from typing import Dict, Tuple

IS_ORIGINAL_FICTIONAL_CHARACTER: bool = True

# Realistic 1.72 m adult proportion system matching EI-05 PROXY_STUDENT height
HEIGHT_M: float = 1.72
SHOULDER_WIDTH_M: float = 0.42
HIP_Z_M: float = 0.90
KNEE_Z_M: float = 0.47
HEAD_RADIUS_M: float = 0.115
FOOT_LEN_M: float = 0.26
STRIDE_LENGTH_M: float = 0.72
WALK_CYCLE_FRAMES: int = 30  # 1.0s full left+right stride @ 30 FPS -> speed = 0.72 m/s

ARMATURE_BONE_NAMES: Tuple[str, ...] = (
    "ROOT",
    "PELVIS",
    "SPINE_LOWER",
    "SPINE_UPPER",
    "CHEST",
    "NECK",
    "HEAD",
    "SHOULDER_L",
    "UPPER_ARM_L",
    "FOREARM_L",
    "HAND_L",
    "SHOULDER_R",
    "UPPER_ARM_R",
    "FOREARM_R",
    "HAND_R",
    "THIGH_L",
    "SHIN_L",
    "FOOT_L",
    "TOE_L",
    "THIGH_R",
    "SHIN_R",
    "FOOT_R",
    "TOE_R",
)

POSE_LIBRARY_NAMES: Tuple[str, ...] = (
    "DRIVING",
    "VEHICLE_STOPPED",
    "SEATBELT_RELEASED",
    "REACH_DOOR_HANDLE",
    "OPEN_DOOR",
    "EXIT_VEHICLE",
    "STANDING",
    "WALKING",
    "BUILDING_ENTRY",
    "LABORATORY_STANDING",
    "HOLD_PIPETTE",
    "OBSERVE_EXPERIMENT",
)

SKIN_SPEC = {
    "base_hex": "#A97553",
    "subsurface_weight": 0.18,
    "subsurface_scale": 0.008,
    "roughness": 0.48,
}

# Provisional extended working timeline shared with EI-23 (reconciled in EI-27)
CHARACTER_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "deceleration_stop": (395, 425),
    "seatbelt_and_door_open": (425, 447),
    "student_exit": (440, 482),
    "standing_door_close": (480, 504),
    "campus_walking": (498, 550),
    "interior_lab_transition": (545, 567),
}
