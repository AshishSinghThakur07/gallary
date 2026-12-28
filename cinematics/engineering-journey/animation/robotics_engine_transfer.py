"""Rigid robotic engine lift & vehicle-bay handoff (frames 88-110)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.object_transfer import setup_object_transfer
from animation.robot_motion import apply_pose_at_frame
from animation.robot_poses import get_pose
from config.mechanical_sequence_config import (
    ENGINE_HANDOFF_WORLD_LOC,
    SEQUENCE_WINDOWS,
)
from config.shot_config import SCENE_ANCHORS
from modules.robotics.robot_rig import RobotRigHandles


def animate_robotics_engine_transfer(
    robot_rig: RobotRigHandles,
    engine_root: bpy.types.Object,
) -> None:
    """Coordinate EI-07 robot lift of rigid ENGINE_ROOT without altering internal piston keyframes."""
    f_act_s, f_act_e = SEQUENCE_WINDOWS["robot_activation"]
    f_app_s, f_app_e = SEQUENCE_WINDOWS["fixture_approach"]
    f_lift_s, f_lift_e = SEQUENCE_WINDOWS["engine_lift"]
    f_tx_s, f_tx_e = SEQUENCE_WINDOWS["engine_transfer"]

    # Causal handoff: stays at REST until electrical signal arrives at frame 30
    apply_pose_at_frame(robot_rig, get_pose("REST"), 1)
    apply_pose_at_frame(robot_rig, get_pose("REST"), f_act_s)
    apply_pose_at_frame(robot_rig, get_pose("ACTIVATION"), f_act_e)
    apply_pose_at_frame(robot_rig, get_pose("READY"), f_act_e + 7)

    # Approach assembled engine cleanly as cutaway finishes closing (88-96)
    apply_pose_at_frame(robot_rig, get_pose("ENGINE_COMPONENT_APPROACH"), f_app_s)
    apply_pose_at_frame(robot_rig, get_pose("ENGINE_LIFT"), f_app_e)
    apply_pose_at_frame(robot_rig, get_pose("ENGINE_TRANSFER"), f_lift_e)
    apply_pose_at_frame(robot_rig, get_pose("ENGINE_INSTALL"), f_tx_e)

    # Single rigid CHILD_OF transfer on ENGINE_ROOT (internal crankshaft/pistons remain intact!)
    setup_object_transfer(
        payload_obj=engine_root,
        parent_target=robot_rig.tools["TOOL_B_ENGINE_FIXTURE"],
        source_loc=SCENE_ANCHORS["ENGINE_ASSEMBLY_CENTER"],
        dest_loc=ENGINE_HANDOFF_WORLD_LOC,
        grip_frame=f_lift_s,
        release_frame=f_tx_e,
        constraint_name="EngineLiftTransfer",
    )
    _ = f_tx_s
