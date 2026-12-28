"""Student character seated driving attachment to RHD DRIVER_ANCHOR (EI-23)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.object_transfer import setup_object_transfer
from config.architecture_config import CAMPUS_ANCHORS
from config.character_config import CHARACTER_TIMELINE_WINDOWS


def attach_student_driving(student_root: bpy.types.Object, driver_anchor: bpy.types.Object) -> bpy.types.Constraint:
    f_exit_start, _ = CHARACTER_TIMELINE_WINDOWS["student_exit"]
    return setup_object_transfer(
        payload_obj=student_root,
        parent_target=driver_anchor,
        source_loc=CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"],
        dest_loc=CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"],
        grip_frame=1,
        release_frame=f_exit_start,
        constraint_name="EI23_DriverSeatAttach",
    )
