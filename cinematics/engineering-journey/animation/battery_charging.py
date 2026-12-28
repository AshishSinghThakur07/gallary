"""Progressive five-segment charging indicator animation (EI-14, frames 174-187)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_TIMELINE_WINDOWS


def animate_battery_charging(indicators: List[bpy.types.Object]) -> None:
    f_start, f_end = BATTERY_TIMELINE_WINDOWS["charging_progression"]
    step = max(1, (f_end - f_start) // max(1, len(indicators)))
    for i, seg in enumerate(indicators):
        t_on = f_start + i * step
        seg.scale = (0.062, 0.032, 0.002)
        seg.keyframe_insert(data_path="scale", frame=max(1, t_on - 1))
        seg.scale = (0.062, 0.032, 0.014)
        seg.keyframe_insert(data_path="scale", frame=t_on + 1)
