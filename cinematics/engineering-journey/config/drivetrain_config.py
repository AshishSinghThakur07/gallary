"""Declarative hybrid drivetrain, electric traction motor & install config (EI-12, zero `bpy`)."""

from __future__ import annotations

from typing import Dict, Tuple

from config.engine_config import ENGINE_CONTRACT
from config.mechanical_sequence_config import ENGINE_HANDOFF_WORLD_LOC
from config.vehicle_config import BATTERY_BAY_CENTER_LOCAL, ENGINE_BAY_CENTER_LOCAL

Vec3 = Tuple[float, float, float]

# Verified non-resized fit inside EI-11 ENGINE_BAY_CLEARANCE_XYZ (0.74, 0.82, 0.64)
ENGINE_BOUNDS_XYZ: Vec3 = tuple(ENGINE_CONTRACT["bounding_dimensions_xyz_m"])  # (0.48, 0.58, 0.52)
ENGINE_INSTALL_START_WORLD: Vec3 = ENGINE_HANDOFF_WORLD_LOC  # (0.0, 1.15, 1.05) from EI-10
ENGINE_INSTALL_FINAL_WORLD: Vec3 = ENGINE_BAY_CENTER_LOCAL   # (0.0, 1.15, 0.62)

# Electric traction motor positioned beside rear transmission bell-housing (plug-in hybrid)
ELECTRIC_MOTOR_SPEC = {
    "local_pos": (-0.28, 0.72, 0.44),
    "outer_radius_m": 0.135,
    "length_m": 0.28,
    "stator_radius_m": 0.112,
    "rotor_radius_m": 0.068,
    "cooling_fins": 10,
}

# Power-combining e-CVT / transaxle unit linking inline-4 flywheel + electric motor
POWER_SPLIT_UNIT_SPEC = {
    "local_pos": (0.0, 0.72, 0.44),
    "dimensions_xyz_m": (0.34, 0.26, 0.24),
}

# Power control inverter sitting directly above power-split unit feeding future battery
POWER_CONTROL_UNIT_SPEC = {
    "local_pos": (0.18, 0.66, 0.68),
    "dimensions_xyz_m": (0.24, 0.28, 0.10),
}

# Organized high-voltage orange harness route from PCU -> unoccupied BATTERY_BAY
HV_CABLE_WAYPOINTS: Tuple[Vec3, ...] = (
    (0.18, 0.54, 0.64),
    (0.16, 0.22, 0.36),
    (0.12, -0.10, 0.34),
    (0.08, BATTERY_BAY_CENTER_LOCAL[1] + 0.46, BATTERY_BAY_CENTER_LOCAL[2]),
)

DRIVETRAIN_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "engine_approach": (105, 123),
    "engine_seat": (118, 134),
    "motor_and_drivetrain_establish": (125, 140),
    "electrical_transition_camera": (135, 150),
}

ENGINE_OWNERSHIP_HANDOFF = {
    "pre_install_owner": "robot_tool_b_child_of",
    "post_install_owner": "VEHICLE_ROOT",
    "release_frame": 134,
}
