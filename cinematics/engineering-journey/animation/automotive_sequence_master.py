"""Single authoritative EI-16..EI-20 automotive sequence orchestrator."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from animation.dashboard_activation import animate_dashboard_activation
from animation.dashboard_speed import animate_dashboard_speed
from animation.steering_animation import animate_steering
from animation.suspension_response import animate_suspension_response
from animation.vehicle_body_assembly import animate_vehicle_body_assembly
from animation.vehicle_ignition import animate_vehicle_ignition
from animation.vehicle_motion import animate_vehicle_motion
from animation.wheel_rotation import animate_wheel_rotation


def orchestrate_automotive_sequence(
    path_control: bpy.types.Object,
    suspension_ctrl: bpy.types.Object,
    wheels: list[bpy.types.Object],
    steer_controls: Dict[str, bpy.types.Object],
    body_parts: Dict[str, object],
    cluster_obj: bpy.types.Object,
) -> None:
    """Bind one non-conflicting timeline across body, dashboard, lights, drive & wheels."""
    animate_vehicle_body_assembly(body_parts)
    animate_dashboard_activation(cluster_obj)
    lights = body_parts.get("lights", {})
    if isinstance(lights, dict):
        animate_vehicle_ignition(lights)
    animate_vehicle_motion(path_control)
    animate_wheel_rotation(wheels)
    animate_steering(steer_controls)
    animate_suspension_response(suspension_ctrl)
    animate_dashboard_speed(cluster_obj)
