"""Cinematic shutter & selective DOF optics helper preserving mechanical readability."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.realism_config import SHUTTER_DEFAULT, SHUTTER_MECHANICAL_HERO


def configure_motion_blur(
    scene: bpy.types.Scene,
    enabled: bool,
    mechanical_hero: bool = False,
) -> None:
    scene.render.use_motion_blur = enabled
    if enabled:
        scene.render.motion_blur_shutter = (
            SHUTTER_MECHANICAL_HERO if mechanical_hero else SHUTTER_DEFAULT
        )


def configure_selective_dof(
    camera_obj: bpy.types.Object,
    focus_target: bpy.types.Object,
    enabled: bool,
    fstop: float = 5.6,
) -> None:
    if camera_obj.type != "CAMERA" or camera_obj.data is None:
        return
    camera_obj.data.dof.use_dof = enabled
    camera_obj.data.dof.focus_object = focus_target
    camera_obj.data.dof.aperture_fstop = fstop
