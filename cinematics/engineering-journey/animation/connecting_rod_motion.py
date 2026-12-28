"""Connecting rod big-end tracking & exact tilt angle derived from master crank angle."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from utils.anim_compat import set_keyframe_interpolation
from utils.mechanical_math import crank_angle_for_frame, solve_engine_state


def keyframe_connecting_rods(
    rod_roots: list[bpy.types.Object],
    start_frame: int = 48,
    end_frame: int = 88,
    revolutions: float = 2.0,
) -> None:
    """Align every rod's origin to its crankpin & rotate around +Y to meet wrist pin at X=0."""
    for frame in range(start_frame, end_frame + 1):
        theta = crank_angle_for_frame(frame, start_frame, end_frame, revolutions)
        states = solve_engine_state(theta)
        for r_root, st in zip(rod_roots, states):
            r_root.location.x = st.crankpin_x
            r_root.location.z = st.crankpin_z
            r_root.rotation_euler.y = st.rod_angle_y_rad
            r_root.keyframe_insert(data_path="location", index=0, frame=frame)
            r_root.keyframe_insert(data_path="location", index=2, frame=frame)
            r_root.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)

    for r_root in rod_roots:
        set_keyframe_interpolation(r_root, "LINEAR", None)
