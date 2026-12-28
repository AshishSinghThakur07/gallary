"""Simplified seatbelt release beat inside parked vehicle (EI-23)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import CHARACTER_TIMELINE_WINDOWS


def animate_seatbelt_release(student_root: bpy.types.Object) -> None:
    f0, f1 = CHARACTER_TIMELINE_WINDOWS["seatbelt_and_door_open"]
    student_root["seatbelt_fastened"] = True
    student_root.keyframe_insert(data_path='["seatbelt_fastened"]', frame=f0)
    student_root["seatbelt_fastened"] = False
    student_root.keyframe_insert(data_path='["seatbelt_fastened"]', frame=min(f1, f0 + 8))
