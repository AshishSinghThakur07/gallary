"""Declarative solar array, hinge deployment & charging station config (EI-13, zero `bpy`)."""

from __future__ import annotations

import math
from typing import Dict, Tuple

from config.shot_config import SCENE_ANCHORS

Vec3 = Tuple[float, float, float]

SOLAR_ARRAY_ORIGIN: Vec3 = SCENE_ANCHORS["SOLAR_ARRAY_CENTER"]       # (4.6, 0.6, 1.85)
CHARGING_STATION_ORIGIN: Vec3 = SCENE_ANCHORS["BATTERY_CHARGING_STATION"]  # (3.2, 0.6, 0.72)

# Three-panel deployable canopy (center fixed tilt + 2 hinged side wings)
PANEL_SPEC = {
    "panel_width_x_m": 0.92,
    "panel_length_y_m": 1.38,
    "frame_thickness_z_m": 0.048,
    "glass_thickness_z_m": 0.008,
    "cell_rows": 6,
    "cell_cols": 4,
    "cell_gap_m": 0.012,
    "deployed_tilt_rad": math.radians(24.0),
    "wing_folded_angle_rad": math.radians(158.0),
    "wing_deployed_angle_rad": 0.0,
    "hinge_clearance_m": 0.025,
}

# Restrained orange directional power trace: solar array -> controller -> charging dock
ENERGY_PATH_WAYPOINTS: Tuple[Vec3, ...] = (
    (4.6, 0.6, 1.42),
    (4.2, 0.6, 0.96),
    (3.75, 0.6, 0.78),
    (3.2, 0.6, 0.72),
)

SOLAR_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "station_intro": (140, 155),
    "panel_deployment": (150, 173),
    "photovoltaic_activation": (165, 184),
    "energy_flow_to_battery": (175, 195),
}
