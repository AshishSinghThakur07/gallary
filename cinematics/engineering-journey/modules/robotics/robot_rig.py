"""Assembles the canonical hierarchical industrial robotic arm rig."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.robotics_config import (
    FOREARM_LEN_M,
    TURRET_HEIGHT_Z,
    UPPER_ARM_LEN_M,
)
from modules.environment import link_exclusively
from modules.robotics.robot_base import build_robot_base
from modules.robotics.robot_cables import build_robot_cables
from modules.robotics.robot_gripper import GripperHandles, build_gripper
from modules.robotics.robot_joints import build_servo_joint
from modules.robotics.robot_segments import build_arm_segment, build_tool_flange
from modules.robotics.robot_tools import build_modular_tools


@dataclass
class RobotRigHandles:
    root: bpy.types.Object
    rail: bpy.types.Object
    base: bpy.types.Object
    base_rotation: bpy.types.Object
    shoulder_pivot: bpy.types.Object
    upper_arm: bpy.types.Object
    elbow_pivot: bpy.types.Object
    forearm: bpy.types.Object
    wrist_rotation: bpy.types.Object
    wrist_pivot: bpy.types.Object
    tool_flange: bpy.types.Object
    gripper: GripperHandles
    tools: Dict[str, bpy.types.Object]
    status_led: bpy.types.Object


def _pivot_empty(
    name: str,
    location: tuple[float, float, float],
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    empty = bpy.data.objects.new(name, None)
    empty.empty_display_type = "PLAIN_AXES"
    empty.empty_display_size = 0.28
    empty.location = location
    empty.hide_render = True
    link_exclusively(empty, collection)
    empty.parent = parent
    return empty


def build_industrial_robot(
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> RobotRigHandles:
    """Assemble ROBOT_ROOT -> RAIL/BASE -> TURRET -> SHOULDER -> ELBOW -> WRIST -> FLANGE -> TOOLS."""
    root = bpy.data.objects.get("ROBOT_ROOT") or bpy.data.objects.new("ROBOT_ROOT", None)
    root.location = (0.0, 0.0, 0.0)
    link_exclusively(root, collection)

    rail, base, base_rot, status_led = build_robot_base(root, collection, materials)

    shoulder_pivot = _pivot_empty("SHOULDER_PIVOT", (0.0, 0.0, TURRET_HEIGHT_Z), collection, base_rot)
    build_servo_joint("JNT_Shoulder", 0.22, 0.48, collection, shoulder_pivot, materials)
    upper_arm = build_arm_segment(
        "UPPER_ARM", UPPER_ARM_LEN_M, 0.28, 0.28, collection, shoulder_pivot, materials
    )

    elbow_pivot = _pivot_empty("ELBOW_PIVOT", (0.0, 0.0, UPPER_ARM_LEN_M), collection, shoulder_pivot)
    build_servo_joint("JNT_Elbow", 0.17, 0.38, collection, elbow_pivot, materials)
    forearm = build_arm_segment(
        "FOREARM", FOREARM_LEN_M, 0.22, 0.22, collection, elbow_pivot, materials
    )

    wrist_rot = _pivot_empty("WRIST_ROTATION", (0.0, 0.0, FOREARM_LEN_M), collection, elbow_pivot)
    wrist_pivot = _pivot_empty("WRIST_PIVOT", (0.0, 0.0, 0.14), collection, wrist_rot)
    build_servo_joint("JNT_Wrist", 0.11, 0.26, collection, wrist_pivot, materials)

    tool_flange = build_tool_flange(collection, wrist_pivot, materials, offset_z=0.16)
    gripper = build_gripper(collection, tool_flange, materials)
    tools = build_modular_tools(collection, tool_flange, gripper.root, materials)
    build_robot_cables(collection, upper_arm, forearm, materials)

    return RobotRigHandles(
        root=root,
        rail=rail,
        base=base,
        base_rotation=base_rot,
        shoulder_pivot=shoulder_pivot,
        upper_arm=upper_arm,
        elbow_pivot=elbow_pivot,
        forearm=forearm,
        wrist_rotation=wrist_rot,
        wrist_pivot=wrist_pivot,
        tool_flange=tool_flange,
        gripper=gripper,
        tools=tools,
        status_led=status_led,
    )
