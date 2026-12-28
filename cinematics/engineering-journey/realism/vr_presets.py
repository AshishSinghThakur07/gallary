"""Scale-aware ambient occlusion, 5 HDRI/procedural env profiles, particle presets,
shot-specific motion-blur shutters & color-grade specs (VR-04..VR-10, zero `bpy`).
"""

from __future__ import annotations

from typing import Dict, Tuple

# VR-04: Scale-dependent AO radii preventing huge dark halos on macro props
AO_DISTANCE_BY_SCALE_M: Dict[str, float] = {
    "electronics": 0.035,
    "engine": 0.14,
    "robotics": 0.24,
    "automotive": 0.36,
    "laboratory": 0.12,
    "architecture": 0.85,
    "bridge": 1.40,
}

# VR-05: Five distinct environment profiles (zero unverified external HDRIs)
ENVIRONMENT_PROFILES: Dict[str, Dict[str, object]] = {
    "INDUSTRIAL_STUDIO": {"bg_hex": "#101B35", "env_strength": 0.78, "sky_mode": "procedural_dome", "key_temp_rgb": (1.0, 0.96, 0.90)},
    "AUTOMOTIVE_STUDIO": {"bg_hex": "#0E1729", "env_strength": 0.92, "sky_mode": "strip_softbox", "key_temp_rgb": (0.98, 0.98, 1.0)},
    "OUTDOOR_SOLAR": {"bg_hex": "#1E304F", "env_strength": 0.95, "sky_mode": "procedural_sky", "key_temp_rgb": (1.0, 0.94, 0.82)},
    "BRIDGE_ARCHITECTURE": {"bg_hex": "#1C2E4A", "env_strength": 0.88, "sky_mode": "procedural_sky", "key_temp_rgb": (1.0, 0.95, 0.86)},
    "SCIENTIFIC_LAB": {"bg_hex": "#182438", "env_strength": 0.80, "sky_mode": "soft_window", "key_temp_rgb": (0.95, 0.97, 1.0)},
}

# VR-08: Deterministic particle system presets (strictly zero manufacturing sparks!)
PARTICLE_PRESETS: Dict[str, Dict[str, object]] = {
    "industrial_dust": {"max_count": 120, "radius_m": 0.008, "gravity": 0.0, "buoyancy": 0.01, "enabled_in_draft": False},
    "pcb_signal_markers": {"max_count": 24, "radius_m": 0.002, "gravity": 0.0, "buoyancy": 0.0, "enabled_in_draft": True},
    "road_dust_off_pavement": {"max_count": 64, "radius_m": 0.025, "gravity": 0.15, "buoyancy": 0.04, "enabled_in_draft": False},
    "lab_suspended_dust": {"max_count": 50, "radius_m": 0.004, "gravity": 0.0, "buoyancy": 0.005, "enabled_in_draft": False},
    "beaker_bubbles": {"max_count": 48, "radius_m": 0.004, "gravity": 0.0, "buoyancy": 0.35, "enabled_in_draft": False},
}

# VR-09: Shot-specific motion blur shutter fractions (frames)
SHOT_SHUTTER_TABLE: Dict[str, float] = {
    "mechanical_demo": 0.22,
    "grip_contact": 0.12,
    "robotic_transfer": 0.32,
    "automotive_tracking": 0.42,
    "architectural_slow": 0.16,
    "beaker_droplet": 0.28,
}

# VR-10: Scene-matched color grade targets preserving RRGI Deep Navy / Ivory / Orange
SCENE_COLOR_GRADES: Dict[str, Tuple[float, float]] = {
    # (exposure_ev, saturation_mult)
    "electronics": (0.05, 0.98),
    "robotics_mechanical": (0.00, 0.98),
    "automotive": (0.00, 0.96),
    "sustainability": (-0.05, 0.97),
    "civil_arch": (-0.05, 0.96),
    "human_lab": (0.05, 0.97),
    "branding_handoff": (0.00, 1.00),
}
