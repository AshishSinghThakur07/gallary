"""Centralized EI-R01 cinematic realism configuration (zero `bpy` imports).

Applies across completed modules (EI-04..EI-10) and sets reusable presets for
future vehicle, solar, bridge, architecture, student & laboratory modules (EI-11..EI-30).
Tuned for ASUS Vivobook 16 class hardware: i5-13420H / Intel UHD Graphics / 15.6 GB RAM.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

# 3-tier Object-space noise frequencies (prevents texture swimming during motion)
NOISE_SCALE_LEVELS: Dict[str, Tuple[float, float]] = {
    "macro": (2.5, 6.0),     # architectural concrete, asphalt, factory floor
    "medium": (14.0, 32.0),  # cast engine block, housings, rubber, steel
    "micro": (64.0, 120.0),  # machined metals, piston crowns, brushed aluminum
}

# Provisional EI-R01 roughness variation bounds per surface class
ROUGHNESS_RANGES: Dict[str, Tuple[float, float]] = {
    "polished_piston": (0.15, 0.30),
    "machined_steel": (0.22, 0.40),
    "brushed_aluminum": (0.28, 0.48),
    "cast_engine_block": (0.48, 0.72),
    "painted_robot_housing": (0.32, 0.52),
    "automotive_paint": (0.20, 0.40),
    "industrial_rubber": (0.60, 0.85),
    "structural_concrete": (0.70, 0.95),
    "architectural_matte": (0.65, 0.90),
    "glass": (0.02, 0.08),
    "pcb": (0.42, 0.56),
    "solar_cell": (0.14, 0.24),
    "scientific_liquid": (0.04, 0.10),
}

# On-screen-size cylinder segment guidance
CYLINDER_SEGMENTS: Dict[str, Tuple[int, int]] = {
    "background": (12, 24),
    "medium": (24, 48),
    "hero": (48, 96),
}

# Exact 21 EI-R01 material preset names mapped onto canonical `material_config.py` specs
# (prevents maintaining two diverging material libraries!)
REALISM_PRESET_ALIASES: Dict[str, str] = {
    "MAT_MachinedAluminum": "MAT_BrushedAluminum",
    "MAT_BrushedSteel": "MAT_MachinedMetal",
    "MAT_CastIron": "MAT_DarkSteel",
    "MAT_DarkIndustrialSteel": "MAT_DarkSteel",
    "MAT_PaintedIndustrialMetal": "MAT_IndustrialNavy",
    "MAT_OrangeRobotHousing": "MAT_SignatureOrange",
    "MAT_PolishedPiston": "MAT_BrushedAluminum",
    "MAT_CopperTrace": "MAT_CopperConductor",
    "MAT_PCBSubstrate": "MAT_CircuitBoard",
    "MAT_ProcessorPackage": "MAT_IndustrialNavy",
    "MAT_AutomotivePaint": "MAT_AutomotivePaint",
    "MAT_AutomotiveGlass": "MAT_AutomotiveGlass",
    "MAT_CarbonComposite": "MAT_BatteryHousing",
    "MAT_TireRubber": "MAT_BlackRubber",
    "MAT_RoadAsphalt": "MAT_RoadAsphalt",
    "MAT_StructuralConcrete": "MAT_Concrete",
    "MAT_SolarCell": "MAT_SolarCell",
    "MAT_BatteryEnclosure": "MAT_BatteryHousing",
    "MAT_LaboratoryGlass": "MAT_LaboratoryGlass",
    "MAT_ScientificLiquid": "MAT_ScientificLiquid",
    "MAT_ArchitecturalIvory": "MAT_ArchitecturalIvory",
}

# Materials receiving anisotropic reflection grain (selective only!)
ANISOTROPIC_MATERIALS: Dict[str, float] = {
    "MAT_BrushedAluminum": 0.42,
    "MAT_MachinedAluminum": 0.45,
    "MAT_BrushedSteel": 0.40,
    "MAT_MachinedMetal": 0.35,
    "MAT_PolishedPiston": 0.55,
}

# Subtle contact AO mix weights (never over-darkened double AO)
AO_MIX_STRENGTH: float = 0.22
AO_DISTANCE_M: float = 0.18

# Motion blur shutter settings (kept moderate so mechanical detail never smears)
SHUTTER_DEFAULT: float = 0.35
SHUTTER_MECHANICAL_HERO: float = 0.22

# Color grading & restrained post-processing
COLOR_GRADE_CONFIG = {
    "preferred_view_transform": "AgX",
    "fallback_view_transform": "Filmic",
    "preferred_look": "AgX - Medium High Contrast",
    "fallback_look": "Medium High Contrast",
    "exposure": 0.0,
    "gamma": 1.0,
    "saturation": 0.98,
    "glare_enabled": True,
    "glare_threshold": 2.4,
    "glare_mix": -0.82,  # subtle highlight bloom only
    "vignette_enabled": False,
    "chromatic_aberration_enabled": False,
    "film_grain_enabled": False,
}

# Future-module physical standards (EI-11..EI-25)
FUTURE_PRESETS = {
    "automotive": {
        "wheel_rotation_rule": "angular_displacement_rad = travel_distance_m / wheel_radius_m",
        "panel_gap_mm": 3.5,
        "glass_ior": 1.52,
    },
    "human": {
        "skin_sss_weight": 0.18,
        "skin_sss_scale": 0.008,
        "original_character_only": True,
    },
    "glass_and_liquid": {
        "borosilicate_glass_ior": 1.50,
        "water_liquid_ior": 1.33,
        "prefer_lightweight_mesh_ripples": True,
    },
    "particles": {
        "allow_manufacturing_sparks": False,
        "max_dust_particles": 180,
        "max_beaker_bubbles": 48,
    },
    "volumetrics": {
        "draft_enabled": False,
        "preview_enabled": False,
        "final_density": 0.004,
    },
}


@dataclass(frozen=True)
class RealismRenderProfile:
    id: str
    engine: str  # "EEVEE" | "CYCLES"
    width: int
    height: int
    fps: int
    samples: int
    use_shadows: bool
    shadow_size: str
    use_raytracing: bool
    use_volumetrics: bool
    use_motion_blur: bool
    shutter: float
    use_compositor: bool
    cycles_max_bounces: int
    use_denoising: bool


REALISM_PROFILES: Dict[str, RealismRenderProfile] = {
    "DRAFT": RealismRenderProfile(
        "DRAFT", "EEVEE", 640, 360, 30, 16, False, "512", False, False, False, 0.0, False, 2, False
    ),
    "PREVIEW": RealismRenderProfile(
        "PREVIEW", "EEVEE", 1280, 720, 30, 32, True, "1024", False, False, False, 0.0, True, 4, False
    ),
    "FINAL_EEVEE": RealismRenderProfile(
        "FINAL_EEVEE", "EEVEE", 1920, 1080, 30, 64, True, "2048", True, True, True, SHUTTER_DEFAULT, True, 6, False
    ),
    "FINAL_CYCLES": RealismRenderProfile(
        "FINAL_CYCLES", "CYCLES", 1920, 1080, 30, 96, True, "2048", True, True, True, SHUTTER_DEFAULT, True, 6, True
    ),
}

# Strictly unverified until real Blender frames are inspected visually
QUALITY_SCORECARD_CATEGORIES: Tuple[str, ...] = (
    "geometry_quality",
    "surface_realism",
    "material_differentiation",
    "mechanical_accuracy",
    "physical_movement",
    "reflection_quality",
    "contact_shadows",
    "global_illumination",
    "camera_motion",
    "lighting_composition",
    "cinematic_color",
    "atmospheric_depth",
    "temporal_stability",
    "rendering_efficiency",
    "overall_visual_consistency",
)
