"""Top-down circular ripple transition handoff for EI-26 (frames 680-710)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS, EXTENDED_EI26_HANDOFF


def animate_ripple_branding_handoff(camera_obj: bpy.types.Object, target_obj: bpy.types.Object) -> None:
    f0, f1 = EXPERIMENT_TIMELINE_WINDOWS["branding_camera_handoff"]
    tx, ty, tz = EXTENDED_EI26_HANDOFF["world_xyz"]
    target_obj.location = (tx, ty, tz)
    target_obj.keyframe_insert(data_path="location", frame=f0)
    camera_obj.location = (tx + 0.16, ty - 0.24, tz + 0.28)
    camera_obj.keyframe_insert(data_path="location", frame=f0)
    camera_obj.location = (tx, ty - 0.005, tz + 0.42)  # crisp top-down circular framing for EI-26
    camera_obj.keyframe_insert(data_path="location", frame=f1)
