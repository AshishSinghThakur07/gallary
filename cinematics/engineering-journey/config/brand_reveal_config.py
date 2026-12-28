"""Official RRGI EXHIBITION 2026 closing brand reveal config (EI-26, zero `bpy`).

Continues directly from EI-25 top-down ripple handoff (`frame 710`) into Deep Navy
(`#101B35`), thin Signature Orange (`#FF8500`) ring contraction, sharp unblurred
vector/HTML typography, and a smooth handoff into Warm Ivory (`#F7F4EC`) HeroSection.
"""

from __future__ import annotations

from typing import Dict, Tuple

OFFICIAL_WORDMARK_LINES: Tuple[str, ...] = ("RRGI", "EXHIBITION", "2026")
FORBIDDEN_EVENT_NAMES: Tuple[str, ...] = ("Innovathon", "Innovathon 2.0", "RRGI Innovathon 2.0")

# Verified against src/config/navigation.ts:118 (`MENU_EDITORIAL_META.statement`)
APPROVED_SITE_TAGLINE: str = "Where bold ideas step off the page and into the room."
CHAPTER_02_LABEL_NOT_TAGLINE: str = "Ideas Beyond Boundaries"

BRAND_COLORS = {
    "deep_navy": "#101B35",
    "warm_ivory": "#F7F4EC",
    "signature_orange": "#FF8500",
}

# 8-stage ripple-to-brand progression (frames 710..750 @ 30 FPS)
REVEAL_STAGES: Tuple[Tuple[str, int, int], ...] = (
    ("camera_approaches_ripple", 700, 710),
    ("circular_waves_spread", 708, 718),
    ("reflected_lights_elongate", 712, 720),
    ("liquid_fills_viewport", 716, 724),
    ("outer_ripple_orange_ring", 720, 728),
    ("background_resolves_navy", 722, 732),
    ("ring_contracts_to_accent", 728, 736),
    ("typography_settles_to_ivory", 732, 750),
)

# Sharp vector/HTML typography stagger (strictly zero motion blur or DOF on text!)
TYPOGRAPHY_MOTION = {
    "rrgi_start_frame": 732,
    "exhibition_mask_start_frame": 735,
    "year_start_frame": 738,
    "accent_rule_start_frame": 740,
    "settle_frame": 746,
    "homepage_ivory_crossfade_frames": (744, 750),
    "apply_motion_blur_to_text": False,
    "apply_dof_to_text": False,
}

PARTICLE_REFINEMENT = {
    "max_count": 28,
    "color_hex": "#FF8500",
    "size_range_m": (0.002, 0.006),
    "allow_sparks_or_fireworks": False,
}

HOMEPAGE_HANDOFF_SPEC: Dict[str, object] = {
    "target_component": "HeroSection.tsx",
    "target_surface_hex": "#F7F4EC",
    "exit_transition_ms": 520,
    "duplicate_heading_allowed": False,
    "homepage_mounted_behind_preloader": True,
}
