"""Keyframe animation curves across all 10 shots with AUTO_CLAMPED Bezier handles."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.camera_config import DEFAULT_HANDLE_TYPE, DEFAULT_INTERPOLATION
from config.shot_config import SHOT_DEFINITIONS
from modules.camera_rig import CameraRigHandles
from utils.anim_compat import get_action_fcurves


def _clamp_action_handles(id_data: bpy.types.ID) -> None:
    """Prevent Bezier overshoot on all camera location/target/lens curves."""
    for fcurve in get_action_fcurves(id_data):
        for kp in fcurve.keyframe_points:
            kp.interpolation = DEFAULT_INTERPOLATION
            kp.handle_left_type = DEFAULT_HANDLE_TYPE
            kp.handle_right_type = DEFAULT_HANDLE_TYPE


def keyframe_camera_rig(
    rig: CameraRigHandles,
    variant: str = "desktop",
    enable_dof: bool = False,
) -> None:
    """Author native Blender keyframes across S01-S10 for desktop (16:9) or mobile (9:16)."""
    if variant not in ("desktop", "mobile"):
        raise ValueError(f"Expected variant 'desktop' or 'mobile', got: {variant!r}")

    for shot in SHOT_DEFINITIONS:
        pose_a = shot.desktop_start if variant == "desktop" else shot.mobile_start
        pose_b = shot.desktop_end if variant == "desktop" else shot.mobile_end

        for frame, pose in ((shot.start_frame, pose_a), (shot.end_frame, pose_b)):
            rig.position.location = pose.location
            rig.position.keyframe_insert(data_path="location", frame=frame)

            rig.look_target.location = pose.target
            rig.look_target.keyframe_insert(data_path="location", frame=frame)

            rig.focus_target.location = pose.target
            rig.focus_target.keyframe_insert(data_path="location", frame=frame)

            rig.camera.data.lens = pose.focal_length_mm
            rig.camera.data.keyframe_insert(data_path="lens", frame=frame)

            if enable_dof:
                rig.camera.data.dof.use_dof = shot.dof_enabled
                rig.camera.data.dof.aperture_fstop = shot.dof_fstop
                rig.camera.data.dof.keyframe_insert(data_path="use_dof", frame=frame)
                rig.camera.data.dof.keyframe_insert(data_path="aperture_fstop", frame=frame)

    _clamp_action_handles(rig.position)
    _clamp_action_handles(rig.look_target)
    _clamp_action_handles(rig.focus_target)
    _clamp_action_handles(rig.camera.data)
