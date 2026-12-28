"""Robot pose application & activation/transfer sequencing with load-aware inertia."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.robot_poses import clamp_joint, get_pose
from config.robotics_config import TOOL_IDS, RobotPose
from modules.robotics.robot_rig import RobotRigHandles


def apply_pose_at_frame(rig: RobotRigHandles, pose: RobotPose, frame: int) -> None:
    """Write clamped joint angles, rail position, symmetric gripper jaw & tool visibility."""
    rig.base.location.x = clamp_joint("base_slide_x", pose.base_slide_x)
    rig.base.keyframe_insert(data_path="location", index=0, frame=frame)

    rig.base_rotation.rotation_euler.z = clamp_joint("base_yaw", pose.base_yaw)
    rig.base_rotation.keyframe_insert(data_path="rotation_euler", index=2, frame=frame)

    rig.shoulder_pivot.rotation_euler.y = clamp_joint("shoulder_pitch", pose.shoulder_pitch)
    rig.shoulder_pivot.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)

    rig.elbow_pivot.rotation_euler.y = clamp_joint("elbow_pitch", pose.elbow_pitch)
    rig.elbow_pivot.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)

    rig.wrist_rotation.rotation_euler.z = clamp_joint("wrist_roll", pose.wrist_roll)
    rig.wrist_rotation.keyframe_insert(data_path="rotation_euler", index=2, frame=frame)

    rig.wrist_pivot.rotation_euler.y = clamp_joint("wrist_pitch", pose.wrist_pitch)
    rig.wrist_pivot.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)

    jaw_offset = 0.045 + clamp_joint("gripper_open", pose.gripper_open) * 0.065
    rig.gripper.left_finger.location.x = -jaw_offset
    rig.gripper.right_finger.location.x = jaw_offset
    rig.gripper.left_finger.keyframe_insert(data_path="location", index=0, frame=frame)
    rig.gripper.right_finger.keyframe_insert(data_path="location", index=0, frame=frame)

    # Modular end-effector swap (Tool A / B / C)
    for tid in TOOL_IDS:
        tool_obj = rig.tools[tid]
        hidden = tid != pose.active_tool
        tool_obj.hide_render = hidden
        tool_obj.keyframe_insert(data_path="hide_render", frame=frame)


def animate_robot_sequence(rig: RobotRigHandles) -> None:
    """Author coordinated robot motion connecting EI-06 activation -> EI-10 engine -> EI-15 battery."""
    # Status LED powers on cleanly from frame 30 -> 39 matching ELEC_Robot_Controller
    led_mat = rig.status_led.data.materials[0]
    bsdf = led_mat.node_tree.nodes.get("Principled BSDF") if led_mat.node_tree else None
    if bsdf and "Emission Strength" in bsdf.inputs:
        sock = bsdf.inputs["Emission Strength"]
        sock.default_value = 0.0
        sock.keyframe_insert(data_path="default_value", frame=1)
        sock.default_value = 0.0
        sock.keyframe_insert(data_path="default_value", frame=32)
        sock.default_value = 3.2
        sock.keyframe_insert(data_path="default_value", frame=39)

    schedule = (
        (1, "REST"),
        (30, "REST"),
        (39, "ACTIVATION"),
        (46, "READY"),
        (56, "ENGINE_COMPONENT_APPROACH"),
        (64, "ENGINE_COMPONENT_GRIP"),
        (78, "ENGINE_LIFT"),
        (98, "ENGINE_TRANSFER"),
        (114, "ENGINE_INSTALL"),
        (196, "BATTERY_APPROACH"),
        (206, "BATTERY_GRIP"),
        (216, "BATTERY_LIFT"),
        (226, "BATTERY_TRANSFER"),
        (234, "BATTERY_INSTALL"),
        (240, "RETRACT"),
        (260, "FINAL_REST"),
    )
    for frame, pose_name in schedule:
        apply_pose_at_frame(rig, get_pose(pose_name), frame)

    # AUTO_CLAMPED Bezier prevents overshoot; heavy-load poses decelerate smoothly
    from utils.anim_compat import set_keyframe_interpolation

    for obj in (
        rig.base,
        rig.base_rotation,
        rig.shoulder_pivot,
        rig.elbow_pivot,
        rig.wrist_rotation,
        rig.wrist_pivot,
        rig.gripper.left_finger,
        rig.gripper.right_finger,
    ):
        set_keyframe_interpolation(obj, "BEZIER", "AUTO_CLAMPED")
