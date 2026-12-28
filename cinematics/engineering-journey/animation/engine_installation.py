"""Transform-preserving EI-12 engine seating handoff onto VEHICLE_ROOT."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.drivetrain_config import (
    DRIVETRAIN_TIMELINE_WINDOWS,
    ENGINE_INSTALL_FINAL_WORLD,
    ENGINE_INSTALL_START_WORLD,
    ENGINE_OWNERSHIP_HANDOFF,
)
from animation.object_transfer import setup_object_transfer


def animate_engine_installation(
    engine_root: bpy.types.Object,
    robot_tool_b: bpy.types.Object,
) -> bpy.types.Constraint:
    """Lower ENGINE_ROOT smoothly from EI-10 handoff into bay mounts, releasing robot."""
    f_start, _ = DRIVETRAIN_TIMELINE_WINDOWS["engine_approach"]
    f_release = int(ENGINE_OWNERSHIP_HANDOFF["release_frame"])
    return setup_object_transfer(
        payload_obj=engine_root,
        parent_target=robot_tool_b,
        source_loc=ENGINE_INSTALL_START_WORLD,
        dest_loc=ENGINE_INSTALL_FINAL_WORLD,
        grip_frame=f_start,
        release_frame=f_release,
        constraint_name="EI12_EngineInstallAttach",
    )
