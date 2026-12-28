"""Authoritative EI-20 automotive sequence & campus proxy config (zero `bpy`)."""

from __future__ import annotations

from typing import Dict, Tuple

from config.shot_config import SCENE_ANCHORS

# Provisional EI-20 crossing frames (vehicle enters BRIDGE_ENTRY at 338, AFTER bridge done at 330)
CROSSING_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "final_bridge_approach": (320, 338),
    "bridge_entry": (338, 354),
    "structural_crossing": (350, 373),
    "bridge_exit_campus_intro": (365, 385),
    "institutional_approach_brake": (380, 396),
}

# Lightweight institutional building proxy replaced in EI-21
INSTITUTION_PROXY_SPEC = {
    "name": "DEV_PROXY_Institution_Building",
    "anchor": "LAB_ENTRANCE",
    "location": SCENE_ANCHORS["LAB_ENTRANCE"],
    "dimensions_xyz_m": (20.0, 14.0, 8.8),
    "vehicle_stop_point": SCENE_ANCHORS["VEHICLE_STOP_POINT"],
    "driver_door_side": "+X_RIGHT_HAND_DRIVE",
    "pedestrian_route_clear": True,
}

# Extended film target recommendation noted for EI-27 reconciliation
CINEMATIC_PACING_NOTE = (
    "Provisional 18s (540 frames) schedule may expand to 22-25s during EI-27 so "
    "student exit, walking cadence, and laboratory ripple breathe naturally."
)
