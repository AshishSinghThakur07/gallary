"""Controlled solar energy conduit reveal animation (EI-13, frames 175-195)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.solar_config import SOLAR_TIMELINE_WINDOWS


def animate_solar_generation(energy_conduit: bpy.types.Object) -> None:
    """Animate curve bevel factor end (0 -> 1) representing directional electrical output."""
    f_start, f_end = SOLAR_TIMELINE_WINDOWS["energy_flow_to_battery"]
    curve = energy_conduit.data
    curve.bevel_factor_end = 0.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f_start)
    curve.bevel_factor_end = 1.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f_end)
