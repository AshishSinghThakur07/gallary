"""Stride-coupled root-motion walking cycle preventing foot sliding (EI-22, zero `bpy`)."""

from __future__ import annotations

import math

from config.character_config import STRIDE_LENGTH_M, WALK_CYCLE_FRAMES


def evaluate_walk_displacement_m(frame_offset: float) -> float:
    """Exact ground displacement coupled to stride length / cycle frames."""
    return (max(0.0, frame_offset) / WALK_CYCLE_FRAMES) * STRIDE_LENGTH_M


def evaluate_arm_swing_rad(frame_offset: float) -> float:
    phase = 2.0 * math.pi * (frame_offset / WALK_CYCLE_FRAMES)
    return 0.28 * math.sin(phase)
