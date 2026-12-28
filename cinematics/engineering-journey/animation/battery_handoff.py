"""Clean charging connector disengagement prior to robotic pickup (EI-14, frames 190-195)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_TIMELINE_WINDOWS


def animate_battery_disconnect(connector: bpy.types.Object) -> None:
    f_start, f_end = BATTERY_TIMELINE_WINDOWS["connector_disconnect"]
    base_loc = tuple(connector.location)
    connector.location = base_loc
    connector.keyframe_insert(data_path="location", frame=f_start)
    connector.location = (base_loc[0] + 0.22, base_loc[1], base_loc[2])
    connector.keyframe_insert(data_path="location", frame=f_end)
