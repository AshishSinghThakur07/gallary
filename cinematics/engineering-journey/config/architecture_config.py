"""Authoritative conceptual research facility & campus anchors (EI-21, zero `bpy`).

No authorized campus photo/blueprint reference exists in repository — this builds
an original conceptual institutional research building (NOT a literal replica,
zero fabricated seals or official signage beyond reserved RRGI EXHIBITION 2026 fascia).
"""

from __future__ import annotations

from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

IS_LITERAL_CAMPUS_REPLICA: bool = False
RESERVED_EVENT_FASCIA_TEXT: str = "RRGI EXHIBITION 2026"

# All 10 required spatial anchors aligned directly to EI-05 & EI-17 (+Y travel, RHD +X exit)
CAMPUS_ANCHORS: Dict[str, Vec3] = {
    "CAMPUS_ENTRY": (0.0, 44.5, 0.0),
    "BUILDING_CENTER": (0.0, 61.0, 0.0),
    "VEHICLE_APPROACH": (0.0, 47.0, 0.0),
    "VEHICLE_STOP_POSITION": (0.0, 50.8, 0.0),
    "DRIVER_EXIT_POSITION": (1.35, 50.75, 0.0),     # Indian RHD (+X side) clear of car body (+0.91)
    "PEDESTRIAN_PATH_START": (1.55, 51.2, 0.02),
    "BUILDING_ENTRANCE": (0.0, 54.0, 0.02),
    "LOBBY_TRANSITION": (0.0, 55.6, 0.15),
    "LABORATORY_ENTRANCE": (0.0, 56.6, 0.15),
    "LABORATORY_WORKBENCH": (0.0, 57.6, 1.02),
}

BUILDING_SPEC = {
    "width_x_m": 20.0,
    "depth_y_m": 14.0,
    "floors": 3,
    "floor_height_m": 2.9,
    "total_height_m": 8.8,
    "column_xs": (-9.2, -4.6, 0.0, 4.6, 9.2),
    "column_ys": (54.4, 60.8, 67.2),
    "doorway_width_m": 3.2,
    "doorway_height_m": 2.6,
}

# Provisional extended working timeline (reconciled centrally in EI-27)
ARCHITECTURE_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "destination_intro": (360, 380),
    "foundation_and_columns": (375, 397),
    "flooring_and_facade": (390, 410),
    "windows_and_entrance": (400, 425),
    "campus_reveal_hold": (415, 440),
}
