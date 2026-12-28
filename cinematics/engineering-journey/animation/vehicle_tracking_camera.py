"""Controlled tracking camera rig offsets with smooth AUTO_CLAMPED inertia (EI-20)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.automotive_sequence_config import CROSSING_TIMELINE_WINDOWS
from utils.vehicle_path_utils import evaluate_ground_z_m, evaluate_vehicle_y_m


def animate_vehicle_tracking_camera(camera_obj: bpy.types.Object, target_obj: bpy.types.Object) -> None:
    f0 = CROSSING_TIMELINE_WINDOWS["final_bridge_approach"][0]
    f1 = CROSSING_TIMELINE_WINDOWS["institutional_approach_brake"][1]
    for frame in range(f0, f1 + 1, 6):
        vy = evaluate_vehicle_y_m(frame)
        vz = evaluate_ground_z_m(vy)
        target_obj.location = (0.0, vy + 0.6, vz + 0.95)
        target_obj.keyframe_insert(data_path="location", frame=frame)
        camera_obj.location = (7.8, vy - 5.2, vz + 3.4)
        camera_obj.keyframe_insert(data_path="location", frame=frame)
