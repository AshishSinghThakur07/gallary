"""World-space grounded student exit stepping clear of RHD +X doorway (EI-23)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.architecture_config import CAMPUS_ANCHORS
from config.character_config import CHARACTER_TIMELINE_WINDOWS


def animate_vehicle_exit(student_root: bpy.types.Object) -> None:
    f0, f1 = CHARACTER_TIMELINE_WINDOWS["student_exit"]
    ex, ey, _ = CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"]
    student_root.location = (0.36, ey, 0.56)
    student_root.keyframe_insert(data_path="location", frame=f0)
    student_root.location = (ex, ey, 0.0)
    student_root.keyframe_insert(data_path="location", frame=f1)
