"""Hierarchical building assembly sequence (EI-21, frames 375-425)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.architecture_config import ARCHITECTURE_TIMELINE_WINDOWS


def animate_building_assembly(
    columns: List[bpy.types.Object],
    slabs: List[bpy.types.Object],
    walls: List[bpy.types.Object],
    windows: List[bpy.types.Object],
) -> None:
    c0, c1 = ARCHITECTURE_TIMELINE_WINDOWS["foundation_and_columns"]
    f0, f1 = ARCHITECTURE_TIMELINE_WINDOWS["flooring_and_facade"]
    w0, w1 = ARCHITECTURE_TIMELINE_WINDOWS["windows_and_entrance"]
    for group, start, end, dz in ((columns, c0, c1, -4.2), (slabs, f0, f1, 2.0), (walls, f0 + 2, f1, 1.8), (windows, w0, w1, 1.2)):
        for obj in group:
            zf = float(obj.location[2])
            obj.location[2] = zf + dz
            obj.keyframe_insert(data_path="location", index=2, frame=start)
            obj.location[2] = zf
            obj.keyframe_insert(data_path="location", index=2, frame=end)
