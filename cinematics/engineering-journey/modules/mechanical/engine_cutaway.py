"""Clean sectional engine cutaway toggle (no overlapping semi-transparent soup)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def set_cutaway_state(front_wall: bpy.types.Object, cutaway_open: bool) -> None:
    """Toggle separable front block wall cleanly for internal mechanical readability."""
    front_wall.hide_render = cutaway_open
    front_wall.hide_viewport = cutaway_open


def keyframe_cutaway_window(
    front_wall: bpy.types.Object,
    open_frame: int,
    close_frame: int,
) -> None:
    """Open cutaway during mechanical demo and close cleanly before vehicle transfer."""
    for frame, hidden in (
        (max(1, open_frame - 1), False),
        (open_frame, True),
        (max(open_frame, close_frame - 1), True),
        (close_frame, False),
    ):
        front_wall.hide_render = hidden
        front_wall.keyframe_insert(data_path="hide_render", frame=frame)
