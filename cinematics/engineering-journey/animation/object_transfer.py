"""Deterministic transform-preserving object attachment helper for robotic transfers.

Uses Blender `CHILD_OF` constraints with constant-keyed influence (0 -> 1 on grip,
1 -> 0 on release) plus an explicit world-space destination keyframe so isolated
single-frame renders NEVER show teleported or detached payloads.
"""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def setup_object_transfer(
    payload_obj: bpy.types.Object,
    parent_target: bpy.types.Object,
    source_loc: tuple[float, float, float],
    dest_loc: tuple[float, float, float],
    grip_frame: int,
    release_frame: int,
    constraint_name: str = "TransferAttach",
) -> bpy.types.Constraint:
    """Configure deterministic source -> robot -> destination handoff without teleporting."""
    payload_obj.location = source_loc
    payload_obj.keyframe_insert(data_path="location", frame=max(1, grip_frame - 1))

    # Remove stale constraint with same name if re-running build idempotently
    existing = payload_obj.constraints.get(constraint_name)
    if existing is not None:
        payload_obj.constraints.remove(existing)

    con = payload_obj.constraints.new(type="CHILD_OF")
    con.name = constraint_name
    con.target = parent_target
    con.use_scale_x = False
    con.use_scale_y = False
    con.use_scale_z = False

    # Influence strictly 0 before grip, 1 during transfer, 0 after release
    con.influence = 0.0
    con.keyframe_insert(data_path="influence", frame=max(1, grip_frame - 1))
    con.influence = 1.0
    con.keyframe_insert(data_path="influence", frame=grip_frame)
    con.influence = 1.0
    con.keyframe_insert(data_path="influence", frame=max(grip_frame, release_frame - 1))
    con.influence = 0.0
    con.keyframe_insert(data_path="influence", frame=release_frame)

    # Settle destination keyframe so released payload stays grounded cleanly
    payload_obj.location = dest_loc
    payload_obj.keyframe_insert(data_path="location", frame=release_frame)

    # Use CONSTANT interpolation on influence switches to prevent drift/interpolation ghosts
    from utils.anim_compat import get_action_fcurves

    for fc in get_action_fcurves(payload_obj):
        if constraint_name in fc.data_path and "influence" in fc.data_path:
            for kp in fc.keyframe_points:
                kp.interpolation = "CONSTANT"
    return con
