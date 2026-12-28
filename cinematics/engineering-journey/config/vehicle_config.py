"""Authoritative hybrid vehicle dimensional & assembly config (EI-11, zero `bpy`).

All future vehicle modules (EI-12..EI-17) derive their coordinates strictly from
this single metric source aligned to EI-05 `SCENE_ANCHORS` (`VEHICLE_CHASSIS_CENTER`,
`ENGINE_INSTALL_TARGET`, `BATTERY_INSTALL_TARGET`). Travel direction: `+Y`.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

# Core compact hybrid crossover proportions matching EI-05 PROXY_VEHICLE (1.82, 4.10, 1.46)
VEHICLE_LENGTH_M: float = 4.10
VEHICLE_WIDTH_M: float = 1.82
VEHICLE_HEIGHT_M: float = 1.46
VEHICLE_FORWARD_AXIS: str = "+Y"

WHEELBASE_M: float = 2.68
TRACK_WIDTH_M: float = 1.56
TIRE_RADIUS_M: float = 0.33
TIRE_WIDTH_M: float = 0.215
RIM_RADIUS_M: float = 0.225
GROUND_CLEARANCE_M: float = 0.19

# Axle centers in world-aligned VEHICLE_ROOT space (ground Z = 0.0 -> axle Z = TIRE_RADIUS_M)
FRONT_AXLE_Y: float = WHEELBASE_M * 0.5   # +1.34 m
REAR_AXLE_Y: float = -WHEELBASE_M * 0.5   # -1.34 m
AXLE_Z: float = TIRE_RADIUS_M             # +0.33 m (exact zero tire-ground gap)
WHEEL_HALF_TRACK_X: float = TRACK_WIDTH_M * 0.5  # 0.78 m

# Structural bay reservations aligned identically to EI-05 / EI-10
ENGINE_BAY_CENTER_LOCAL: Vec3 = (0.0, 1.15, 0.62)
ENGINE_BAY_CLEARANCE_XYZ: Vec3 = (0.74, 0.82, 0.64)  # fits EI-08 (0.48 x 0.58 x 0.52) with margin
BATTERY_BAY_CENTER_LOCAL: Vec3 = (0.0, -0.55, 0.42)
BATTERY_BAY_CLEARANCE_XYZ: Vec3 = (0.82, 1.06, 0.30)  # fits EI-14 (0.68 x 0.92 x 0.24) with margin

# Passenger compartment & future EI-16 door hinges (prepared, NOT built in EI-11)
PASSENGER_COMPARTMENT_Y_RANGE: Tuple[float, float] = (-0.95, 0.72)
DOOR_PIVOTS_LOCAL: Dict[str, Vec3] = {
    "DOOR_FL_HINGE": (-0.86, 0.62, 0.68),
    "DOOR_FR_HINGE": (0.86, 0.62, 0.68),
    "DOOR_RL_HINGE": (-0.86, -0.28, 0.68),
    "DOOR_RR_HINGE": (0.86, -0.28, 0.68),
}

# Structural chassis rail layout (longitudinal inner width clears engine & battery bays)
RAIL_OFFSET_X: float = 0.46
RAIL_WIDTH_X: float = 0.09
RAIL_HEIGHT_Z: float = 0.11
RAIL_Z: float = GROUND_CLEARANCE_M + RAIL_HEIGHT_Z * 0.5 + 0.04  # 0.285 m
RAIL_LEN_Y: float = 3.56

# Wheel assemblies (FL/FR/RL/RR)
@dataclass(frozen=True)
class WheelMountSpec:
    name: str
    local_pos: Vec3
    is_front: bool
    side_sign: int  # -1 left, +1 right


WHEEL_MOUNTS: Tuple[WheelMountSpec, ...] = (
    WheelMountSpec("WHEEL_FL", (-WHEEL_HALF_TRACK_X, FRONT_AXLE_Y, AXLE_Z), True, -1),
    WheelMountSpec("WHEEL_FR", (WHEEL_HALF_TRACK_X, FRONT_AXLE_Y, AXLE_Z), True, 1),
    WheelMountSpec("WHEEL_RL", (-WHEEL_HALF_TRACK_X, REAR_AXLE_Y, AXLE_Z), False, -1),
    WheelMountSpec("WHEEL_RR", (WHEEL_HALF_TRACK_X, REAR_AXLE_Y, AXLE_Z), False, 1),
)

# Brake specifications (caliper MUST remain stationary relative to knuckle)
BRAKE_SPEC = {
    "disc_radius_m": 0.165,
    "disc_thickness_m": 0.024,
    "caliper_rotates_with_wheel": False,
    "disc_rotates_with_wheel": True,
}

# VR-11 / VR-15 wheel & suspension geometry standards
WHEEL_GEOMETRY_SPEC = {
    "tire_radial_segments": 48,
    "tire_profile_segments": 16,
    "tread_grooves": 4,
    "tread_lug_count": 32,
    "rim_spokes": 5,
    "fastener_bolts": 5,
    "spring_coils": 6,
    "spring_wire_radius_m": 0.011,
}

# Provisional EI-11 assembly frame windows (coordinating with EI-10 overlap frames 90-110)
CHASSIS_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "foundation_enter": (90, 105),
    "crossmembers_and_axles": (100, 114),
    "suspension_attach": (104, 118),
    "hubs_and_brakes": (108, 122),
    "wheels_attach": (114, 130),
    "rolling_chassis_hold": (130, 144),
}

# Required EI-11 root hierarchy object names
VEHICLE_HIERARCHY_NAMES: Tuple[str, ...] = (
    "VEHICLE_ROOT",
    "BODY_ROOT",
    "CHASSIS_ROOT",
    "ENGINE_BAY",
    "BATTERY_BAY",
    "FRONT_SUSPENSION",
    "REAR_SUSPENSION",
    "WHEEL_FL",
    "WHEEL_FR",
    "WHEEL_RL",
    "WHEEL_RR",
    "MOTOR_ANCHOR",
    "ENGINE_ANCHOR",
    "BATTERY_ANCHOR",
    "DRIVER_ANCHOR",
    "CAMERA_TARGETS",
)
