"""Doorway match-cut laboratory approach & PPE reveal (EI-23)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.character_config import CHARACTER_TIMELINE_WINDOWS


def animate_laboratory_approach(lab_ppe: Dict[str, bpy.types.Object]) -> None:
    f0, _ = CHARACTER_TIMELINE_WINDOWS["interior_lab_transition"]
    for obj in lab_ppe.values():
        obj.hide_render = True
        obj.keyframe_insert(data_path="hide_render", frame=max(1, f0 - 1))
        obj.hide_render = False
        obj.keyframe_insert(data_path="hide_render", frame=f0)
