"""Exact no-slip wheel rotation theta = s / r along +Y travel (EI-17)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from utils.vehicle_path_utils import DRIVE_KEYFRAMES, evaluate_cumulative_distance_m, evaluate_wheel_angle_rad


def animate_wheel_rotation(wheels: List[bpy.types.Object], step: int = 2) -> None:
    f0 = DRIVE_KEYFRAMES[0][0]
    f1 = DRIVE_KEYFRAMES[-1][0]
    for frame in range(f0, f1 + 1, step):
        angle_rad = -evaluate_wheel_angle_rad(evaluate_cumulative_distance_m(frame))  # -X roll moves +Y
        for w in wheels:
            w.rotation_euler[0] = angle_rad
            w.keyframe_insert(data_path="rotation_euler", index=0, frame=frame)
