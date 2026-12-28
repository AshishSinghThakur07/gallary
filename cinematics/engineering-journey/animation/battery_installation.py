"""Mechanical latch engagement & robotic clamp retraction (EI-15, frames 225-245)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_transfer_config import BATTERY_TRANSFER_WINDOWS


def animate_battery_installation(jaws: Dict[str, bpy.types.Object]) -> None:
    f_rel_start, f_rel_end = BATTERY_TRANSFER_WINDOWS["release_and_retract"]
    for key, sign in (("jaw_L", -1.0), ("jaw_R", 1.0)):
        jaw = jaws.get(key)
        if jaw is None:
            continue
        seat_x = float(jaw.location[0])
        jaw.location[0] = seat_x
        jaw.keyframe_insert(data_path="location", index=0, frame=f_rel_start)
        jaw.location[0] = seat_x + sign * 0.08
        jaw.keyframe_insert(data_path="location", index=0, frame=f_rel_start + 5)
        jaw.keyframe_insert(data_path="location", index=0, frame=f_rel_end)
