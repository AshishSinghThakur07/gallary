"""Modular panel-by-panel body assembly AFTER EI-15 battery installation (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import BODY_TIMELINE_WINDOWS


def animate_vehicle_body_assembly(parts: Dict[str, object]) -> None:
    p_start, p_end = BODY_TIMELINE_WINDOWS["body_panels_align"]
    w_start, w_end = BODY_TIMELINE_WINDOWS["windows_and_roof_settle"]
    for group_key, f0, f1, dz in (("front", p_start, p_end, 0.42), ("rear", p_start + 2, p_end, 0.46), ("windows", w_start, w_end, 0.34)):
        group = parts.get(group_key, {})
        if not isinstance(group, dict):
            continue
        for obj in group.values():
            target = tuple(obj.location)
            obj.location = (target[0], target[1], target[2] + dz)
            obj.keyframe_insert(data_path="location", frame=f0)
            obj.location = target
            obj.keyframe_insert(data_path="location", frame=f1)
