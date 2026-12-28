"""Controlled digital cluster illumination holding speed=0 km/h (EI-16)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import BODY_TIMELINE_WINDOWS


def animate_dashboard_activation(cluster_obj: bpy.types.Object) -> None:
    f0, f1 = BODY_TIMELINE_WINDOWS["dashboard_activate"]
    cluster_obj.scale = (0.01, 0.02, 0.01)
    cluster_obj.keyframe_insert(data_path="scale", frame=f0)
    cluster_obj.scale = (0.34, 0.02, 0.11)
    cluster_obj.keyframe_insert(data_path="scale", frame=f1)
