"""Extended EI-25 scientific discovery & branding-handoff config (zero `bpy`).

Fictional illustrative experiment ONLY — zero real chemical formulas or claims.
Extends provisional working cinematic timeline to ~25s (750 frames @ 30 FPS),
flagged cleanly for unified reconciliation in EI-27 without overwriting `animation_config.py`.
"""

from __future__ import annotations

from typing import Dict, Tuple

from config.fluid_config import COLOR_TRANSITION_SPEC, EI26_HANDOFF_CONTRACT
from config.laboratory_config import LAB_HANDOFF_ANCHORS

PROVISIONAL_EXTENDED_DURATION_FRAMES: int = 750  # 25.0s @ 30 FPS
IS_ILLUSTRATIVE_FICTIONAL_EXPERIMENT: bool = True

EXPERIMENT_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "pipette_and_liquid_setup": (590, 615),
    "droplet_formation": (610, 630),
    "droplet_separation_and_fall": (628, 645),
    "liquid_impact": (644, 658),
    "ripple_and_color_transform": (650, 685),
    "bubbles_and_optical_reveal": (670, 695),
    "branding_camera_handoff": (680, 710),
    "reserved_branding_reveal": (710, 750),
}

FOCUS_PROGRESSION_EI25: Tuple[str, ...] = (
    "PIPETTE_GRIP",
    "PIPETTE_TIP",
    "DROPLET_IMPACT",
    "LIQUID_SURFACE",
    "RIPPLE_TARGET",
    "BRANDING_TRANSITION_TARGET",
)

EXTENDED_EI26_HANDOFF = {
    "anchor": EI26_HANDOFF_CONTRACT.transition_target_anchor,
    "world_xyz": LAB_HANDOFF_ANCHORS["BRANDING_TRANSITION_TARGET"],
    "ready_frame": 710,
    "start_hex": COLOR_TRANSITION_SPEC["start_hex"],
    "end_hex": COLOR_TRANSITION_SPEC["end_hex"],
    "target_bg_hex": "#F7F4EC",
    "target_ink_hex": "#101B35",
    "official_event_name": "RRGI EXHIBITION 2026",
}
