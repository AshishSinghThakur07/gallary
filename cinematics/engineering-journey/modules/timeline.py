"""Frame range, FPS, and named Blender timeline marker setup."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.animation_config import FPS, FRAME_END, FRAME_START, FULL_TIMELINE_SEGMENTS


def configure_timeline(scene: bpy.types.Scene) -> None:
    """Configure 30 FPS, 1..540 range, and deterministic named scene markers."""
    scene.render.fps = FPS
    scene.render.fps_base = 1.0
    scene.frame_start = FRAME_START
    scene.frame_end = FRAME_END
    scene.frame_set(FRAME_START)

    # Refresh only project markers (never touch markers in unrelated scenes)
    existing_names = {m.name: m for m in scene.timeline_markers}
    for segment in FULL_TIMELINE_SEGMENTS:
        marker = existing_names.get(segment.marker_name)
        if marker is None:
            scene.timeline_markers.new(segment.marker_name, frame=segment.frame_start)
        else:
            marker.frame = segment.frame_start
