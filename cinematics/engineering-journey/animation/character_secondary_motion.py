"""Restrained breathing & head stabilization secondary motion (EI-22)."""

from __future__ import annotations

import math


def evaluate_breathing_offset_z_m(frame: float, fps: float = 30.0) -> float:
    return 0.004 * math.sin(2.0 * math.pi * (frame / fps) / 3.8)
