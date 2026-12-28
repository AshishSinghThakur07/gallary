"""Synchronized dashboard speed custom property derived from path velocity (EI-17)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import DASHBOARD_SPEC
from utils.vehicle_path_utils import DRIVE_KEYFRAMES, evaluate_velocity_m_s


def animate_dashboard_speed(cluster_obj: bpy.types.Object, step: int = 4) -> None:
    prop = str(DASHBOARD_SPEC["shared_speed_property"])
    f0 = DRIVE_KEYFRAMES[0][0]
    f1 = DRIVE_KEYFRAMES[-1][0]
    for frame in range(f0, f1 + 1, step):
        cluster_obj[prop] = round(max(0.0, evaluate_velocity_m_s(frame) * 3.6), 2)
        cluster_obj.keyframe_insert(data_path=f'["{prop}"]', frame=frame)
