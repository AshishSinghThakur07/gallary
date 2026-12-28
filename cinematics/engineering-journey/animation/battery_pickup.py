"""Robotic approach & clamp closure onto disconnected charged battery (EI-15)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_transfer_config import BATTERY_TRANSFER_WINDOWS


def animate_battery_pickup(jaws: Dict[str, bpy.types.Object]) -> None:
    f_start, f_end = BATTERY_TRANSFER_WINDOWS["robot_approach_attach"]
    for key, sign in (("jaw_L", -1.0), ("jaw_R", 1.0)):
        jaw = jaws.get(key)
        if jaw is None:
            continue
        seat_x = float(jaw.location[0])
        jaw.location[0] = seat_x + sign * 0.07
        jaw.keyframe_insert(data_path="location", index=0, frame=f_start)
        jaw.location[0] = seat_x
        jaw.keyframe_insert(data_path="location", index=0, frame=f_end)
