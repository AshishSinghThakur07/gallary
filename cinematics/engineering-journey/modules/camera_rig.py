"""Non-cyclic Blender camera rig builder with independent look-at & focus controls."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.camera_config import (
    CAMERA_FOCUS_TARGET_NAME,
    CAMERA_LOOK_TARGET_NAME,
    CAMERA_ORIENTATION_NAME,
    CAMERA_PATH_CONTROL_NAME,
    CAMERA_POSITION_NAME,
    CAMERA_ROOT_NAME,
)
from modules.environment import link_exclusively


@dataclass
class CameraRigHandles:
    root: bpy.types.Object
    path_control: bpy.types.Object
    position: bpy.types.Object
    orientation: bpy.types.Object
    camera: bpy.types.Object
    look_target: bpy.types.Object
    focus_target: bpy.types.Object


def _ensure_empty(
    name: str,
    display_type: str,
    size: float,
    collection: bpy.types.Collection,
    parent: bpy.types.Object | None = None,
) -> bpy.types.Object:
    obj = bpy.data.objects.get(name)
    if obj is None:
        obj = bpy.data.objects.new(name, None)
        obj.empty_display_type = display_type
        obj.empty_display_size = size
        link_exclusively(obj, collection)
    obj.hide_render = True
    if parent is not None:
        obj.parent = parent
    return obj


def build_camera_rig(
    camera_obj: bpy.types.Object,
    cam_collection: bpy.types.Collection,
    controls_collection: bpy.types.Collection,
    variant_suffix: str = "",
) -> CameraRigHandles:
    """Create non-cyclic hierarchy: ROOT -> PATH -> POSITION -> ORIENTATION -> CAMERA."""
    sfx = f"_{variant_suffix}" if variant_suffix else ""
    root = _ensure_empty(f"{CAMERA_ROOT_NAME}{sfx}", "PLAIN_AXES", 0.6, controls_collection)
    path_ctl = _ensure_empty(
        f"{CAMERA_PATH_CONTROL_NAME}{sfx}", "CUBE", 0.35, controls_collection, parent=root
    )
    pos_ctl = _ensure_empty(
        f"{CAMERA_POSITION_NAME}{sfx}", "SPHERE", 0.25, controls_collection, parent=path_ctl
    )
    orient_ctl = _ensure_empty(
        f"{CAMERA_ORIENTATION_NAME}{sfx}", "ARROWS", 0.35, controls_collection, parent=pos_ctl
    )

    # Targets stay at world root inside 14_CONTROLS so constraints can never form cycles
    look_target = _ensure_empty(f"{CAMERA_LOOK_TARGET_NAME}{sfx}", "PLAIN_AXES", 0.25, controls_collection)
    focus_target = _ensure_empty(f"{CAMERA_FOCUS_TARGET_NAME}{sfx}", "CIRCLE", 0.20, controls_collection)

    link_exclusively(camera_obj, cam_collection)
    camera_obj.parent = orient_ctl
    camera_obj.location = (0.0, 0.0, 0.0)
    camera_obj.rotation_euler = (0.0, 0.0, 0.0)

    if "Track To" not in orient_ctl.constraints:
        con = orient_ctl.constraints.new(type="TRACK_TO")
        con.target = look_target
        con.track_axis = "TRACK_NEGATIVE_Z"
        con.up_axis = "UP_Y"

    camera_obj.data.dof.use_dof = False
    camera_obj.data.dof.focus_object = focus_target

    return CameraRigHandles(
        root=root,
        path_control=path_ctl,
        position=pos_ctl,
        orientation=orient_ctl,
        camera=camera_obj,
        look_target=look_target,
        focus_target=focus_target,
    )
