"""Authoritative cable-stayed bridge spatial & assembly config (EI-19, zero `bpy`).

Illustrative cinematic structure ONLY — NOT a validated engineering specification.
Completes strictly at `frame 330`, before vehicle enters `BRIDGE_ENTRY` at `frame 338`.
"""

from __future__ import annotations

from typing import Dict, Tuple

BRIDGE_SPAN_Y_RANGE: Tuple[float, float] = (20.0, 42.0)  # 22.0 m matching ZONE_F
BRIDGE_DECK_WIDTH_X_M: float = 6.40
BRIDGE_DECK_THICKNESS_Z_M: float = 0.42
BRIDGE_ENTRY_Z_M: float = 0.40
BRIDGE_MID_Z_M: float = 0.60
BRIDGE_DECK_SEGMENTS: int = 8

# Twin architectural concrete H-towers
TOWER_Y_POSITIONS: Tuple[float, float] = (25.5, 36.5)
TOWER_LEG_OFFSET_X_M: float = 3.55
TOWER_HEIGHT_Z_M: float = 7.40
CABLE_THICKNESS_RADIUS_M: float = 0.032  # thick enough to resist subpixel TAA flicker
CABLES_PER_TOWER_SIDE: int = 4

# Strict causal sequence finishing at frame 330 (prior to vehicle entry frame 338!)
BRIDGE_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "blueprint_intro": (280, 294),
    "foundations_and_towers": (288, 304),
    "deck_segments": (298, 316),
    "stay_cables": (305, 324),
    "road_and_barriers": (315, 330),
    "completed_hold": (330, 338),
}

BRIDGE_COMPLETE_FRAME: int = 330
VEHICLE_ENTRY_ALLOWED_FRAME: int = 338
