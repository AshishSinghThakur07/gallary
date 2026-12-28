"""Exploded modular cell seating & lid closure animation (EI-14, frames 165-179)."""

from __future__ import annotations

from typing import Dict, List

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_TIMELINE_WINDOWS


def animate_battery_assembly(
    modules: List[bpy.types.Object],
    enclosure: Dict[str, bpy.types.Object],
) -> None:
    f_start, f_end = BATTERY_TIMELINE_WINDOWS["enclosure_and_modules"]
    for idx, mod in enumerate(modules):
        final_loc = tuple(mod.location)
        mod.location = (final_loc[0], final_loc[1], final_loc[2] + 0.28 + (idx % 2) * 0.04)
        mod.keyframe_insert(data_path="location", frame=f_start)
        mod.location = final_loc
        mod.keyframe_insert(data_path="location", frame=f_end - 4)

    lid = enclosure.get("lid")
    if lid is not None:
        final_lid = tuple(lid.location)
        lid.location = (final_lid[0], final_lid[1], final_lid[2] + 0.44)
        lid.keyframe_insert(data_path="location", frame=f_start + 3)
        lid.location = final_lid
        lid.keyframe_insert(data_path="location", frame=f_end)
