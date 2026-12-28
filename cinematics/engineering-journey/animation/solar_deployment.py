"""Hinged solar wing unfolding animation with damped settle (EI-13, frames 150-173)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.solar_config import PANEL_SPEC, SOLAR_TIMELINE_WINDOWS
from utils.anim_compat import set_keyframe_interpolation


def animate_solar_deployment(array_parts: Dict[str, bpy.types.Object]) -> None:
    f_start, f_end = SOLAR_TIMELINE_WINDOWS["panel_deployment"]
    folded = float(PANEL_SPEC["wing_folded_angle_rad"])
    deployed = float(PANEL_SPEC["wing_deployed_angle_rad"])
    tilt = float(PANEL_SPEC["deployed_tilt_rad"])

    root = array_parts["root"]
    root.rotation_euler[1] = 0.0
    root.keyframe_insert(data_path="rotation_euler", index=1, frame=f_start)
    root.rotation_euler[1] = tilt
    root.keyframe_insert(data_path="rotation_euler", index=1, frame=f_end)

    for key, sign in (("hinge_L", 1.0), ("hinge_R", -1.0)):
        hinge = array_parts[key]
        hinge.rotation_euler[1] = sign * folded
        hinge.keyframe_insert(data_path="rotation_euler", index=1, frame=f_start)
        hinge.rotation_euler[1] = sign * deployed
        hinge.keyframe_insert(data_path="rotation_euler", index=1, frame=f_end)
        set_keyframe_interpolation(hinge, "BEZIER", "AUTO_CLAMPED")
