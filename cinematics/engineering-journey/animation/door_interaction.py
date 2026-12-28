"""Rigid hinge rotation opening & closing Indian RHD DOOR_FR (EI-23)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import CHARACTER_TIMELINE_WINDOWS
from config.vehicle_body_config import DOOR_RIG_SPEC


def animate_door_interaction(door_fr_hinge: bpy.types.Object) -> None:
    o0, o1 = CHARACTER_TIMELINE_WINDOWS["seatbelt_and_door_open"]
    c0, c1 = CHARACTER_TIMELINE_WINDOWS["standing_door_close"]
    closed = float(DOOR_RIG_SPEC["closed_angle_rad"])
    opened = float(DOOR_RIG_SPEC["open_angle_rad"])

    door_fr_hinge.rotation_euler[2] = closed
    door_fr_hinge.keyframe_insert(data_path="rotation_euler", index=2, frame=o0 + 4)
    door_fr_hinge.rotation_euler[2] = opened
    door_fr_hinge.keyframe_insert(data_path="rotation_euler", index=2, frame=o1)
    door_fr_hinge.keyframe_insert(data_path="rotation_euler", index=2, frame=c0)
    door_fr_hinge.rotation_euler[2] = closed
    door_fr_hinge.keyframe_insert(data_path="rotation_euler", index=2, frame=c1)
