"""Coordinates S02 cutaway reveal, synchronized 2-revolution demo & enclosure close."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.connecting_rod_motion import keyframe_connecting_rods
from animation.crankshaft_motion import keyframe_crankshaft
from animation.piston_kinematics import keyframe_pistons
from modules.mechanical.engine_cutaway import keyframe_cutaway_window


def animate_engine_demonstration(
    crank_root: bpy.types.Object,
    piston_roots: list[bpy.types.Object],
    rod_roots: list[bpy.types.Object],
    front_wall: bpy.types.Object,
    cutaway_open_frame: int = 46,
    demo_start_frame: int = 48,
    demo_end_frame: int = 88,
    cutaway_close_frame: int = 90,
    revolutions: float = 2.0,
) -> None:
    """Author reliable baked per-frame slider-crank keyframes (18 deg/frame @ 30 FPS)."""
    keyframe_cutaway_window(front_wall, cutaway_open_frame, cutaway_close_frame)
    keyframe_crankshaft(crank_root, demo_start_frame, demo_end_frame, revolutions)
    keyframe_pistons(piston_roots, demo_start_frame, demo_end_frame, revolutions)
    keyframe_connecting_rods(rod_roots, demo_start_frame, demo_end_frame, revolutions)
