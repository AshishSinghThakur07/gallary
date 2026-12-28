"""Restrained front steering animation keeping straight bridge path stable (EI-17)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]


def animate_steering(steer_controls: Dict[str, bpy.types.Object]) -> None:
    """Keep wheels straight on aligned +Y highway; slight parking settle on approach."""
    for ctrl in steer_controls.values():
        ctrl.rotation_euler[2] = 0.0
        ctrl.keyframe_insert(data_path="rotation_euler", index=2, frame=275)
        ctrl.keyframe_insert(data_path="rotation_euler", index=2, frame=396)
