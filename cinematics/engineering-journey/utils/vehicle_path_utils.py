"""Deterministic vehicle driving path, cumulative distance & speed math (EI-17, zero `bpy`)."""

from __future__ import annotations

import math
from typing import Dict, List, Tuple

from config.shot_config import SCENE_ANCHORS
from config.vehicle_config import TIRE_RADIUS_M

Vec3 = Tuple[float, float, float]

# Centralized driving trajectory anchors along +Y (ground Z matches bridge deck elevation)
DRIVING_PATH_ANCHORS: Tuple[Tuple[str, Vec3], ...] = (
    ("ASSEMBLY_EXIT", (0.0, 0.0, 0.0)),
    ("ROAD_ENTRY", (0.0, SCENE_ANCHORS["VEHICLE_EXIT"][1], 0.0)),
    ("ROAD_MIDPOINT", (0.0, 12.0, 0.0)),
    ("BRIDGE_APPROACH", (0.0, 17.5, 0.0)),
    ("BRIDGE_ENTRY", (0.0, SCENE_ANCHORS["BRIDGE_ENTRY"][1], 0.40)),
    ("BRIDGE_MIDPOINT", (0.0, SCENE_ANCHORS["BRIDGE_MIDPOINT"][1], 0.60)),
    ("BRIDGE_EXIT", (0.0, SCENE_ANCHORS["BRIDGE_EXIT"][1], 0.40)),
    ("INSTITUTION_APPROACH", (0.0, SCENE_ANCHORS["INSTITUTION_APPROACH"][1], 0.0)),
    ("PARKING_POSITION", (0.0, SCENE_ANCHORS["VEHICLE_STOP_POINT"][1], 0.0)),
)

# Authoritative motion schedule keeping car strictly before BRIDGE_ENTRY (Y=20) until frame 338
DRIVE_KEYFRAMES: Tuple[Tuple[int, float], ...] = (
    (275, 0.0),    # stationary ready state
    (285, 0.0),    # departure begins
    (310, 6.2),    # controlled departure acceleration
    (330, 16.0),   # approaches bridge entry as bridge completes at frame 330
    (338, 20.0),   # BRIDGE_ENTRY (strictly after bridge completion!)
    (358, 31.0),   # BRIDGE_MIDPOINT
    (376, 42.0),   # BRIDGE_EXIT
    (386, 47.0),   # INSTITUTION_APPROACH
    (396, 50.8),   # PARKING_POSITION (smooth braking stop)
)

TOTAL_PATH_Y_M: float = DRIVING_PATH_ANCHORS[-1][1][1]


def _smoothstep(t: float) -> float:
    u = max(0.0, min(1.0, t))
    return u * u * (3.0 - 2.0 * u)


def evaluate_vehicle_y_m(frame: float) -> float:
    """Piecewise C1-smooth Y coordinate along travel path."""
    if frame <= DRIVE_KEYFRAMES[0][0]:
        return DRIVE_KEYFRAMES[0][1]
    if frame >= DRIVE_KEYFRAMES[-1][0]:
        return DRIVE_KEYFRAMES[-1][1]
    for i in range(len(DRIVE_KEYFRAMES) - 1):
        f0, y0 = DRIVE_KEYFRAMES[i]
        f1, y1 = DRIVE_KEYFRAMES[i + 1]
        if f0 <= frame <= f1:
            u = (frame - f0) / max(1e-6, f1 - f0)
            # Ease departure & braking while keeping mid-bridge cruising crisp
            if i == 1 or i == len(DRIVE_KEYFRAMES) - 2:
                u = _smoothstep(u)
            return y0 + (y1 - y0) * u
    return TOTAL_PATH_Y_M


def evaluate_ground_z_m(y_m: float) -> float:
    """Interpolated road/bridge deck elevation matching EI-18/EI-19 anchors."""
    if y_m <= 17.5:
        return 0.0
    if y_m < 20.0:
        return 0.40 * _smoothstep((y_m - 17.5) / 2.5)
    if y_m <= 31.0:
        return 0.40 + 0.20 * math.sin(math.pi * 0.5 * (y_m - 20.0) / 11.0)
    if y_m <= 42.0:
        return 0.40 + 0.20 * math.cos(math.pi * 0.5 * (y_m - 31.0) / 11.0)
    if y_m < 44.5:
        return 0.40 * (1.0 - _smoothstep((y_m - 42.0) / 2.5))
    return 0.0


def evaluate_cumulative_distance_m(frame: float, samples: int = 200) -> float:
    """Arc-length travel distance s(t) integrating (dy, dz) along path."""
    f_start = DRIVE_KEYFRAMES[0][0]
    if frame <= f_start:
        return 0.0
    dist = 0.0
    prev_y = evaluate_vehicle_y_m(f_start)
    prev_z = evaluate_ground_z_m(prev_y)
    for k in range(1, samples + 1):
        fk = f_start + (frame - f_start) * (k / samples)
        yk = evaluate_vehicle_y_m(fk)
        zk = evaluate_ground_z_m(yk)
        dist += math.hypot(yk - prev_y, zk - prev_z)
        prev_y, prev_z = yk, zk
    return dist


def evaluate_wheel_angle_rad(distance_m: float, radius_m: float = TIRE_RADIUS_M) -> float:
    """Exact no-slip rolling angle theta = s / r."""
    return distance_m / max(1e-6, radius_m)


def evaluate_velocity_m_s(frame: float, fps: float = 30.0) -> float:
    y_a = evaluate_vehicle_y_m(frame - 0.5)
    y_b = evaluate_vehicle_y_m(frame + 0.5)
    return (y_b - y_a) * fps


def evaluate_acceleration_m_s2(frame: float, fps: float = 30.0) -> float:
    v_a = evaluate_velocity_m_s(frame - 0.5, fps)
    v_b = evaluate_velocity_m_s(frame + 0.5, fps)
    return (v_b - v_a) * fps


def evaluate_pitch_rad(frame: float) -> float:
    """Restrained squat/dive pitch (rad) clamped to +-0.022 rad (~1.25 deg)."""
    accel = evaluate_acceleration_m_s2(frame)
    return max(-0.022, min(0.022, -accel * 0.0012))


def sample_motion_profile() -> List[Dict[str, float]]:
    return [
        {
            "frame": float(f),
            "y_m": round(evaluate_vehicle_y_m(f), 3),
            "z_m": round(evaluate_ground_z_m(evaluate_vehicle_y_m(f)), 3),
            "speed_kmh": round(evaluate_velocity_m_s(f) * 3.6, 2),
        }
        for f in (275, 285, 310, 330, 338, 358, 376, 386, 396)
    ]
