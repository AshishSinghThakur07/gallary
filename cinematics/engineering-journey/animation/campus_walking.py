"""Stride-coupled walking path from car exit -> BUILDING_ENTRANCE (EI-23)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.architecture_config import CAMPUS_ANCHORS
from config.character_config import CHARACTER_TIMELINE_WINDOWS


def animate_campus_walking(student_root: bpy.types.Object) -> None:
    f0, f1 = CHARACTER_TIMELINE_WINDOWS["campus_walking"]
    sx, sy, sz = CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"]
    bx, by, bz = CAMPUS_ANCHORS["BUILDING_ENTRANCE"]
    student_root.location = (sx, sy, sz)
    student_root.keyframe_insert(data_path="location", frame=f0)
    student_root.location = (bx, by, bz)
    student_root.keyframe_insert(data_path="location", frame=f1)
