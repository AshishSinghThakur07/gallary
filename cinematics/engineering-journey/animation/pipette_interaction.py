"""Pipette stabilization & positioning above BEAKER_CENTER (EI-25)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS
from config.laboratory_config import LAB_HANDOFF_ANCHORS


def animate_pipette_interaction(pipette_obj: bpy.types.Object) -> None:
    f0, f1 = EXPERIMENT_TIMELINE_WINDOWS["pipette_and_liquid_setup"]
    tx, ty, tz = LAB_HANDOFF_ANCHORS["PIPETTE_TIP"]
    pipette_obj.location = (tx + 0.06, ty, tz + 0.14)
    pipette_obj.keyframe_insert(data_path="location", frame=f0)
    pipette_obj.location = (tx, ty, tz + 0.08)
    pipette_obj.keyframe_insert(data_path="location", frame=f1)
