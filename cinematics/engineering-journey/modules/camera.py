"""Camera system façade orchestrating anchors, non-cyclic desktop/mobile rigs & keyframes."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.camera_config import CAMERA_SPECS
from modules.camera_paths import keyframe_camera_rig
from modules.camera_rig import CameraRigHandles, build_camera_rig
from modules.camera_targets import create_scene_anchors
from modules.environment import link_exclusively


def _ensure_camera_object(spec, cam_collection: bpy.types.Collection) -> bpy.types.Object:
    obj = bpy.data.objects.get(spec.name)
    if obj is None:
        cam_data = bpy.data.cameras.new(name=f"{spec.name}_Data")
        obj = bpy.data.objects.new(name=spec.name, object_data=cam_data)
        link_exclusively(obj, cam_collection)
    obj.data.lens = spec.focal_length_mm
    obj.data.sensor_width = spec.sensor_width_mm
    obj.data.clip_start = spec.clip_start_m
    obj.data.clip_end = spec.clip_end_m
    return obj


def setup_cameras(
    scene: bpy.types.Scene,
    cam_collection: bpy.types.Collection,
    controls_collection: bpy.types.Collection,
    animate_shots: bool = True,
    enable_dof: bool = False,
) -> Dict[str, bpy.types.Object]:
    """Create anchors, independent desktop/mobile camera rigs, and optional S01-S10 keyframes."""
    create_scene_anchors(controls_collection)
    cameras: Dict[str, bpy.types.Object] = {}
    rigs: Dict[str, CameraRigHandles] = {}

    for spec in CAMERA_SPECS:
        cam_obj = _ensure_camera_object(spec, cam_collection)
        variant = "mobile" if spec.aspect_label == "9:16" else "desktop"
        suffix = "MOBILE" if variant == "mobile" else ""
        rig = build_camera_rig(cam_obj, cam_collection, controls_collection, variant_suffix=suffix)
        if animate_shots:
            keyframe_camera_rig(rig, variant=variant, enable_dof=enable_dof)
        else:
            rig.position.location = spec.location
            rig.look_target.location = spec.target
            rig.focus_target.location = spec.target
        cameras[spec.name] = cam_obj
        rigs[variant] = rig

    scene.camera = cameras[CAMERA_SPECS[0].name]
    return cameras
