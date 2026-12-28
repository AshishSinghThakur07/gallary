"""Subtle accel squat / brake dive pitch on isolated BODY_SUSPENSION_CONTROL (EI-17)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from utils.vehicle_path_utils import DRIVE_KEYFRAMES, evaluate_pitch_rad


def animate_suspension_response(suspension_ctrl: bpy.types.Object, step: int = 4) -> None:
    f0 = DRIVE_KEYFRAMES[0][0]
    f1 = DRIVE_KEYFRAMES[-1][0]
    for frame in range(f0, f1 + 1, step):
        suspension_ctrl.rotation_euler[0] = evaluate_pitch_rad(frame)
        suspension_ctrl.keyframe_insert(data_path="rotation_euler", index=0, frame=frame)
