"""Subtle headlight power-on illumination without flashing or laser beams (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import BODY_TIMELINE_WINDOWS


def animate_vehicle_ignition(lights: Dict[str, bpy.types.Object]) -> None:
    f0, f1 = BODY_TIMELINE_WINDOWS["headlights_illuminate"]
    for obj in lights.values():
        obj.hide_render = True
        obj.keyframe_insert(data_path="hide_render", frame=max(1, f0 - 1))
        obj.hide_render = False
        obj.keyframe_insert(data_path="hide_render", frame=f0)
        obj.keyframe_insert(data_path="hide_render", frame=f1)
