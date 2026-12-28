"""Strict causal bridge construction animation finishing at frame 330 (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import BRIDGE_TIMELINE_WINDOWS


def animate_bridge_assembly(
    foundations: List[bpy.types.Object],
    towers: List[bpy.types.Object],
    deck_segments: List[bpy.types.Object],
    cables: List[bpy.types.Object],
    barriers: List[bpy.types.Object],
) -> None:
    ft0, ft1 = BRIDGE_TIMELINE_WINDOWS["foundations_and_towers"]
    for obj in foundations + towers:
        z_final = float(obj.location[2])
        obj.location[2] = z_final - 2.6
        obj.keyframe_insert(data_path="location", index=2, frame=ft0)
        obj.location[2] = z_final
        obj.keyframe_insert(data_path="location", index=2, frame=ft1)

    d0, d1 = BRIDGE_TIMELINE_WINDOWS["deck_segments"]
    for idx, seg in enumerate(deck_segments):
        z_final = float(seg.location[2])
        start = d0 + min(idx, 6)
        seg.location[2] = z_final + 1.4
        seg.keyframe_insert(data_path="location", index=2, frame=start)
        seg.location[2] = z_final
        seg.keyframe_insert(data_path="location", index=2, frame=min(d1, start + 12))

    c0, c1 = BRIDGE_TIMELINE_WINDOWS["stay_cables"]
    for cab in cables:
        cab.data.bevel_factor_end = 0.0
        cab.data.keyframe_insert(data_path="bevel_factor_end", frame=c0)
        cab.data.bevel_factor_end = 1.0
        cab.data.keyframe_insert(data_path="bevel_factor_end", frame=c1)

    b0, b1 = BRIDGE_TIMELINE_WINDOWS["road_and_barriers"]
    for bar in barriers:
        z_final = float(bar.location[2])
        bar.location[2] = z_final + 0.8
        bar.keyframe_insert(data_path="location", index=2, frame=b0)
        bar.location[2] = z_final
        bar.keyframe_insert(data_path="location", index=2, frame=b1)
