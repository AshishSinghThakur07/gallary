"""Declarative scientific fluid, droplet & ripple configuration (VR-28, zero `bpy`).

Selects OPTION B (deterministic procedural liquid mesh + shape-key/wave ripple +
teardrop droplet geometry) tailored to ASUS Vivobook 16 class hardware
(Intel UHD Graphics, 15.6 GB RAM) — avoids multi-GB high-resolution fluid bakes
for a short macro shot inside S09/S10.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

SIMULATION_METHOD: str = "OPTION_B_PROCEDURAL_MESH"
FALLBACK_NOTE: str = (
    "Deterministic procedural wave & droplet geometry guarantees reproducible "
    "frame evaluation without multi-GB fluid caches on integrated graphics."
)

# Beaker & liquid physical dimensions (metric, anchored at BEAKER_CENTER)
BEAKER_CENTER_ANCHOR: str = "BEAKER_CENTER"
BRANDING_HANDOFF_ANCHOR: str = "BRANDING_TRANSITION_TARGET"

BEAKER_SPEC = {
    "outer_radius_m": 0.055,
    "wall_thickness_m": 0.0035,
    "inner_radius_m": 0.0515,
    "height_m": 0.165,
    "lip_bevel_m": 0.0028,
    "liquid_level_z_m": 0.095,
    "meniscus_height_m": 0.0022,
    "meniscus_width_m": 0.0065,
    "surface_radial_rings": 28,
    "surface_angular_segments": 48,
}

# Droplet timing inside S09 (frames 397..465) and ripple handoff in S10 (466..540)
DROPLET_TIMING = {
    "pipette_tip_z_m": 0.195,
    "gather_start_frame": 412,
    "elongate_start_frame": 424,
    "pinch_separate_frame": 436,
    "impact_frame": 452,
    "gravity_m_s2": 9.81,
    "cinematic_time_scale": 0.34,  # controlled macro slow-motion feel
    "fps": 30.0,
    "initial_radius_m": 0.0038,
    "max_elongation_ratio": 1.65,
}

RIPPLE_SPEC = {
    "center_xy_local": (0.0, 0.0),
    "initial_amplitude_m": 0.0042,
    "wave_speed_m_s": 0.18,
    "wavelength_m": 0.018,
    "temporal_damping": 1.35,
    "radial_damping": 6.5,
    "secondary_rebound_ratio": 0.38,
    "settle_end_frame": 528,
}

BUBBLE_SPEC = {
    "max_count": 18,
    "radius_range_m": (0.0012, 0.0032),
    "rise_speed_m_s": (0.022, 0.048),
    "lateral_drift_amp_m": 0.0028,
    "seed": 2026,
}

# Stylized illustrative transition (NOT a real chemical reaction claim)
COLOR_TRANSITION_SPEC = {
    "start_hex": "#DCEAF2",       # restrained clear-tinted liquid
    "end_hex": "#FF8500",         # Signature Orange brand handoff
    "spread_start_frame": 452,
    "spread_end_frame": 506,
    "stylized_illustrative_only": True,
}


@dataclass(frozen=True)
class BrandingHandoffContract:
    ripple_center_anchor: str
    transition_target_anchor: str
    transition_ready_frame: int
    max_transition_radius_m: float
    approved_brand_hex: str
    notes: str


EI26_HANDOFF_CONTRACT = BrandingHandoffContract(
    ripple_center_anchor=BEAKER_CENTER_ANCHOR,
    transition_target_anchor=BRANDING_HANDOFF_ANCHOR,
    transition_ready_frame=506,
    max_transition_radius_m=BEAKER_SPEC["inner_radius_m"],
    approved_brand_hex="#FF8500",
    notes="Expanding circular ripple triggers Warm Ivory RRGI EXHIBITION 2026 reveal in EI-26.",
)
