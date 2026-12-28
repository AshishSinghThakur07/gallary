"""Restrained neutral/focused facial control properties (EI-22)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def attach_facial_controls(head_obj: bpy.types.Object) -> None:
    head_obj["blink_weight"] = 0.0
    head_obj["gaze_yaw_rad"] = 0.0
