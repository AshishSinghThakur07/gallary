"""Droplet formation, neck elongation & gravity fall mapped onto EI-25 frames (610-644)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.liquid_motion import evaluate_droplet_state
from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS
from config.fluid_config import DROPLET_TIMING
from config.laboratory_config import LAB_HANDOFF_ANCHORS


def animate_droplet_extended(droplet_obj: bpy.types.Object) -> None:
    bx, by, bz = LAB_HANDOFF_ANCHORS["BEAKER_CENTER"]
    shift = float(EXPERIMENT_TIMELINE_WINDOWS["liquid_impact"][0]) - float(DROPLET_TIMING["impact_frame"])
    f0 = EXPERIMENT_TIMELINE_WINDOWS["droplet_formation"][0]
    f1 = EXPERIMENT_TIMELINE_WINDOWS["liquid_impact"][0] + 1
    for frame in range(f0, f1 + 1, 2):
        st = evaluate_droplet_state(frame - shift)
        droplet_obj.location = (bx, by, bz + float(st["z_m"]))
        droplet_obj.scale = st["scale_xyz"]
        droplet_obj.hide_render = not bool(st["visible"])
        droplet_obj.keyframe_insert(data_path="location", frame=frame)
        droplet_obj.keyframe_insert(data_path="scale", frame=frame)
        droplet_obj.keyframe_insert(data_path="hide_render", frame=frame)
