"""Deterministic piston Z-travel keyframes derived strictly from master crank angle."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from utils.anim_compat import set_keyframe_interpolation
from utils.mechanical_math import crank_angle_for_frame, solve_engine_state


def keyframe_pistons(
    piston_roots: list[bpy.types.Object],
    start_frame: int = 48,
    end_frame: int = 88,
    revolutions: float = 2.0,
) -> None:
    """Bake vertical wrist-pin travel along X=0 cylinder guide axes (zero lateral drift)."""
    for frame in range(start_frame, end_frame + 1):
        theta = crank_angle_for_frame(frame, start_frame, end_frame, revolutions)
        states = solve_engine_state(theta)
        for p_root, st in zip(piston_roots, states):
            p_root.location.x = 0.0
            p_root.location.z = st.wrist_pin_z
            p_root.keyframe_insert(data_path="location", index=0, frame=frame)
            p_root.keyframe_insert(data_path="location", index=2, frame=frame)

    for p_root in piston_roots:
        set_keyframe_interpolation(p_root, "LINEAR", None)
