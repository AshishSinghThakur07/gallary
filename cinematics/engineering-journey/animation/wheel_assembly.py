"""Four-wheel lateral sliding assembly onto hubs (EI-11, frames 114-130)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import CHASSIS_TIMELINE_WINDOWS, WHEEL_MOUNTS
from utils.anim_compat import set_keyframe_interpolation


def animate_wheel_assembly(nodes: Dict[str, bpy.types.Object]) -> None:
    """Slide each wheel inward from clear exploded stance onto exact axle mount."""
    w_start, w_end = CHASSIS_TIMELINE_WINDOWS["wheels_attach"]
    for mount in WHEEL_MOUNTS:
        wheel = nodes.get(mount.name)
        if wheel is None:
            continue
        fx, fy, fz = mount.local_pos
        wheel.location = (fx + mount.side_sign * 0.55, fy, fz)
        wheel.keyframe_insert(data_path="location", frame=w_start)
        wheel.location = (fx, fy, fz)
        wheel.keyframe_insert(data_path="location", frame=w_end)

        set_keyframe_interpolation(wheel, "BEZIER", "AUTO_CLAMPED")
