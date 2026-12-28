"""Deterministic path-driven vehicle translation animation (EI-17, frames 275-396)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from utils.vehicle_path_utils import DRIVE_KEYFRAMES, evaluate_ground_z_m, evaluate_vehicle_y_m


def animate_vehicle_motion(path_control: bpy.types.Object, step: int = 2) -> None:
    f0 = DRIVE_KEYFRAMES[0][0]
    f1 = DRIVE_KEYFRAMES[-1][0]
    for frame in range(f0, f1 + 1, step):
        y = evaluate_vehicle_y_m(frame)
        z = evaluate_ground_z_m(y)
        path_control.location = (0.0, y, z)
        path_control.keyframe_insert(data_path="location", frame=frame)
