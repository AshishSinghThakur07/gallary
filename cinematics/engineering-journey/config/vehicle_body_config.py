"""Authoritative exterior body, RHD interior, glass & lighting config (EI-16, zero `bpy`)."""

from __future__ import annotations

from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

# Indian right-hand-drive layout (+Y forward -> right side is +X)
DRIVER_SIDE: str = "RIGHT_HAND_DRIVE"
DRIVER_SEAT_LOCAL: Vec3 = (0.36, -0.05, 0.56)
PASSENGER_SEAT_LOCAL: Vec3 = (-0.36, -0.05, 0.56)
DRIVER_DOOR_ID: str = "DOOR_FR"

# Rigid hinge rotation limit for future EI-23 student exit (radians around Z)
DOOR_RIG_SPEC = {
    "driver_door_hinge_local": (0.86, 0.62, 0.68),
    "closed_angle_rad": 0.0,
    "open_angle_rad": -1.12,  # swings outward (+X side opening forward-hinged)
    "max_safe_open_rad": -1.22,
    "use_rigid_rotation_only": True,
}

# Body panel dimensions matched cleanly to EI-11 (1.82 W x 4.10 L x 1.46 H)
BODY_PANEL_SPECS: Dict[str, Dict[str, object]] = {
    "hood": {"loc": (0.0, 1.24, 0.90), "scale": (1.58, 1.18, 0.08)},
    "roof": {"loc": (0.0, -0.26, 1.43), "scale": (1.38, 1.72, 0.06)},
    "front_bumper": {"loc": (0.0, 1.94, 0.44), "scale": (1.76, 0.22, 0.42)},
    "rear_bumper": {"loc": (0.0, -1.94, 0.46), "scale": (1.76, 0.22, 0.44)},
    "rear_hatch": {"loc": (0.0, -1.68, 1.06), "scale": (1.50, 0.42, 0.64)},
    "quarter_fl": {"loc": (-0.82, 1.24, 0.68), "scale": (0.14, 1.12, 0.48)},
    "quarter_fr": {"loc": (0.82, 1.24, 0.68), "scale": (0.14, 1.12, 0.48)},
    "quarter_rl": {"loc": (-0.82, -1.26, 0.72), "scale": (0.14, 1.06, 0.56)},
    "quarter_rr": {"loc": (0.82, -1.26, 0.72), "scale": (0.14, 1.06, 0.56)},
}

# Digital instrument cluster defaults (speed strictly 0 until EI-17 motion begins!)
DASHBOARD_SPEC = {
    "cluster_local_pos": (0.36, 0.54, 0.88),
    "screen_size_xyz": (0.34, 0.02, 0.11),
    "initial_speed_kmh": 0.0,
    "shared_speed_property": "dashboard_speed_kmh",
    "battery_display_state": "CHARGED",
}

# Provisional EI-16 assembly timeline (strictly closes battery bay AFTER EI-15 release frame 236)
BODY_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "panels_prepare": (230, 245),
    "body_panels_align": (240, 258),
    "windows_and_roof_settle": (248, 267),
    "dashboard_activate": (255, 275),
    "headlights_illuminate": (268, 282),
    "complete_vehicle_reveal": (278, 290),
}
