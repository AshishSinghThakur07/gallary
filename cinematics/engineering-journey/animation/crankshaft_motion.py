"""Master crankshaft & synchronized flywheel/pulley rotation keyframes."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from utils.anim_compat import set_keyframe_interpolation
from utils.mechanical_math import crank_angle_for_frame


def keyframe_crankshaft(
    crank_root: bpy.types.Object,
    start_frame: int = 48,
    end_frame: int = 88,
    revolutions: float = 2.0,
) -> None:
    """Bake uniform linear rotation around local +Y (flywheel & front pulley follow 1:1)."""
    for frame in range(start_frame, end_frame + 1):
        crank_root.rotation_euler.y = crank_angle_for_frame(frame, start_frame, end_frame, revolutions)
        crank_root.keyframe_insert(data_path="rotation_euler", index=1, frame=frame)

    set_keyframe_interpolation(crank_root, "LINEAR", None, path_contains="rotation_euler")
