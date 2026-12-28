"""Campus reveal framing helper targeting BUILDING_ENTRANCE (EI-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.architecture_config import ARCHITECTURE_TIMELINE_WINDOWS, CAMPUS_ANCHORS


def animate_campus_reveal(target_obj: bpy.types.Object) -> None:
    f0, f1 = ARCHITECTURE_TIMELINE_WINDOWS["campus_reveal_hold"]
    target_obj.location = (0.0, 56.0, 2.8)
    target_obj.keyframe_insert(data_path="location", frame=f0)
    bx, by, _ = CAMPUS_ANCHORS["BUILDING_ENTRANCE"]
    target_obj.location = (bx, by, 1.45)
    target_obj.keyframe_insert(data_path="location", frame=f1)
