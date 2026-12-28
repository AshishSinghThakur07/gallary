"""Authoritative landscape, Indian-context roadway & river config (EI-18, zero `bpy`).

Preserves existing `config/environment_config.py` symbols intact for EI-04 compatibility.
"""

from __future__ import annotations

from typing import Tuple

# Continuous road along +Y connecting ZONE_C (bay) -> ZONE_E -> ZONE_F (bridge) -> ZONE_G
ROAD_WIDTH_M: float = 6.40
ROAD_SHOULDER_WIDTH_M: float = 0.85
ROAD_APPROACH_RANGE_Y: Tuple[float, float] = (4.0, 20.0)
ROAD_CAMPUS_RANGE_Y: Tuple[float, float] = (42.0, 52.5)
MARKING_OFFSET_Z_M: float = 0.008  # prevents z-fighting above asphalt
TRAFFIC_SIDE: str = "LEFT_SIDE_INDIAN_CONTEXT"

# River channel positioned cleanly beneath bridge span (Y = 20..42)
RIVER_SPEC = {
    "center_y_m": 31.0,
    "channel_width_y_m": 16.5,
    "length_x_m": 72.0,
    "water_surface_z_m": -1.35,
    "riverbed_z_m": -2.40,
}

# Restrained miniature vegetation spots keeping road/bridge/camera clear
VEGETATION_CLEAR_HALF_WIDTH_X_M: float = 5.2
TREE_POSITIONS_XYZ: Tuple[Tuple[float, float, float], ...] = (
    (-7.8, 12.5, 0.0),
    (7.6, 14.0, 0.0),
    (-9.2, 46.5, 0.0),
    (8.8, 48.0, 0.0),
    (-11.0, 50.5, 0.0),
    (11.4, 51.0, 0.0),
)
