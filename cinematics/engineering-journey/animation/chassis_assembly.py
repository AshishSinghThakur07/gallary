"""Exploded-to-assembled chassis & suspension animation (EI-11, frames 90-118)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import CHASSIS_TIMELINE_WINDOWS
from utils.anim_compat import set_keyframe_interpolation


def animate_chassis_assembly(nodes: Dict[str, bpy.types.Object]) -> None:
    """Animate foundation -> crossmembers -> suspension with weight-appropriate easing."""
    f_start, f_end = CHASSIS_TIMELINE_WINDOWS["foundation_enter"]
    chassis_root = nodes["CHASSIS_ROOT"]
    chassis_root.location = (0.0, 0.0, -0.45)
    chassis_root.keyframe_insert(data_path="location", frame=f_start)
    chassis_root.location = (0.0, 0.0, 0.0)
    chassis_root.keyframe_insert(data_path="location", frame=f_end)

    s_start, s_end = CHASSIS_TIMELINE_WINDOWS["suspension_attach"]
    for key in ("FRONT_SUSPENSION", "REAR_SUSPENSION"):
        obj = nodes.get(key)
        if obj is None:
            continue
        target_loc = tuple(obj.location)
        obj.location = (target_loc[0], target_loc[1], target_loc[2] + 0.36)
        obj.keyframe_insert(data_path="location", frame=s_start)
        obj.location = target_loc
        obj.keyframe_insert(data_path="location", frame=s_end)

        set_keyframe_interpolation(obj, "BEZIER", "AUTO_CLAMPED")
