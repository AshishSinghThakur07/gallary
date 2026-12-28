"""Electric motor lateral reveal & brief rotor spin (EI-12, frames 125-140)."""

from __future__ import annotations

import math
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import DRIVETRAIN_TIMELINE_WINDOWS


def animate_hybrid_assembly(motor_parts: Dict[str, bpy.types.Object]) -> None:
    f_start, f_end = DRIVETRAIN_TIMELINE_WINDOWS["motor_and_drivetrain_establish"]
    housing = motor_parts.get("housing")
    rotor = motor_parts.get("rotor")

    if housing is not None:
        final_loc = tuple(housing.location)
        housing.location = (final_loc[0] - 0.24, final_loc[1], final_loc[2])
        housing.keyframe_insert(data_path="location", frame=f_start)
        housing.location = final_loc
        housing.keyframe_insert(data_path="location", frame=f_end)

    if rotor is not None:
        rotor.rotation_euler[0] = 0.0
        rotor.keyframe_insert(data_path="rotation_euler", index=0, frame=f_start)
        rotor.rotation_euler[0] = math.pi * 2.0
        rotor.keyframe_insert(data_path="rotation_euler", index=0, frame=f_end)
