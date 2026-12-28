"""Idealized slider-crank kinematics solver synchronized with EI-08 inline-4 geometry.

Educational mechanical visualization only — does not model combustion, friction,
thermodynamics, or engine performance. Zero `bpy` imports.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Tuple

from config.engine_config import (
    CONNECTING_ROD_LEN_M,
    CRANK_CENTER_Z,
    CRANK_PHASE_OFFSETS_RAD,
    CRANK_RADIUS_M,
)


@dataclass(frozen=True)
class CylinderState:
    index: int
    phase_rad: float
    crankpin_x: float
    crankpin_z: float
    wrist_pin_z: float
    rod_angle_y_rad: float
    rod_length_check_m: float


def solve_cylinder_kinematics(
    index: int,
    theta_rad: float,
    phase_rad: float,
    crank_radius: float = CRANK_RADIUS_M,
    rod_length: float = CONNECTING_ROD_LEN_M,
    crank_center_z: float = CRANK_CENTER_Z,
) -> CylinderState:
    """Compute exact crankpin, piston wrist-pin & connecting-rod pose for crank angle `theta_rad`.

    Matches Blender +Y rotation convention: rotating `(r*sin(phi), 0, r*cos(phi))` by `+theta`
    around `+Y` produces `(r*sin(theta+phi), 0, r*cos(theta+phi))`.
    """
    if rod_length <= crank_radius:
        raise ValueError(f"Invalid slider-crank geometry: L ({rod_length}) <= r ({crank_radius}).")

    alpha = theta_rad + phase_rad
    sin_a = math.sin(alpha)
    cos_a = math.cos(alpha)

    crankpin_x = crank_radius * sin_a
    crankpin_z = crank_center_z + crank_radius * cos_a

    radicand = rod_length * rod_length - crankpin_x * crankpin_x
    if radicand < 0.0:
        raise ValueError(f"Negative radicand in slider-crank equation: {radicand}")
    dz = math.sqrt(radicand)
    wrist_z = crankpin_z + dz

    # Rod extends along local +Z; rotating around +Y by atan2(-crankpin_x, dz) aligns small end to X=0
    rod_angle_y = math.atan2(-crankpin_x, dz)
    rod_len_check = math.hypot(-crankpin_x, wrist_z - crankpin_z)

    return CylinderState(
        index=index,
        phase_rad=phase_rad,
        crankpin_x=crankpin_x,
        crankpin_z=crankpin_z,
        wrist_pin_z=wrist_z,
        rod_angle_y_rad=rod_angle_y,
        rod_length_check_m=rod_len_check,
    )


def solve_engine_state(theta_rad: float) -> Tuple[CylinderState, ...]:
    """Derive all four cylinders simultaneously from one authoritative crankshaft angle."""
    return tuple(
        solve_cylinder_kinematics(idx + 1, theta_rad, phase)
        for idx, phase in enumerate(CRANK_PHASE_OFFSETS_RAD)
    )


def crank_angle_for_frame(
    frame: int,
    start_frame: int = 48,
    end_frame: int = 88,
    revolutions: float = 2.0,
) -> float:
    """Return master crankshaft rotation angle (radians) — 18 deg/frame @ 2 rev / 40 frames."""
    if frame <= start_frame:
        return 0.0
    if frame >= end_frame:
        return revolutions * 2.0 * math.pi
    t = (frame - start_frame) / float(end_frame - start_frame)
    return t * revolutions * 2.0 * math.pi
