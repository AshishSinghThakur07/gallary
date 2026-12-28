"""Batch 02 visual realism presets & engineering registries (VR-11..VR-20, zero `bpy`).

Single declarative extension alongside `config/realism_config.py` and `realism/vr_presets.py`.
Does NOT duplicate `config/material_config.py` or `config/shot_config.py`: every material
alias resolves to canonical `MATERIAL_SPECS` and every named focus target resolves to an
existing `SCENE_ANCHORS` entry.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

# ---------------------------------------------------------------------------
# VR-11 — High-Poly Mesh, LOD Tiers & Automotive Geometry Standards
# ---------------------------------------------------------------------------
LOD_PROFILES: Dict[str, Dict[str, object]] = {
    "LOD_HIGH": {
        "purpose": "Close-up cinematic hero shots (S01, S02, S04, S09, S10).",
        "cylinder_segments_range": (48, 96),
        "bevel_segments": 3,
        "subsurf_render_levels": 2,
        "subsurf_viewport_levels": 1,
        "applies_to": ("robot_arm", "gripper", "engine_block", "pistons", "crankshaft", "flywheel", "processor", "vehicle_exterior", "laboratory_glassware"),
    },
    "LOD_MEDIUM": {
        "purpose": "Standard visible mechanical & infrastructure shots (S03, S05, S06, S07, S08).",
        "cylinder_segments_range": (24, 48),
        "bevel_segments": 2,
        "subsurf_render_levels": 1,
        "subsurf_viewport_levels": 0,
        "applies_to": ("battery_enclosure", "solar_frame", "wheels", "bridge_cables", "lab_bench"),
    },
    "LOD_LOW": {
        "purpose": "Background architecture & constrained real-time WebGL scenes.",
        "cylinder_segments_range": (12, 24),
        "bevel_segments": 1,
        "subsurf_render_levels": 0,
        "subsurf_viewport_levels": 0,
        "applies_to": ("background_structures", "fasteners", "distant_foliage", "mobile_webgl_props"),
    },
}

# Prepared for EI-11..EI-17 (no substitute vehicle built prior to EI-11)
AUTOMOTIVE_GEOMETRY_PRESETS: Dict[str, object] = {
    "panel_gap_mm": 3.5,
    "headlight_lens_thickness_mm": 4.0,
    "door_frame_thickness_mm": 45.0,
    "glass_edge_bevel_mm": 2.5,
    "wheel_arch_clearance_mm": 42.0,
    "tire_sidewall_segments": 48,
    "wheel_rim_radial_segments": 48,
    "require_smooth_body_curvature": True,
    "require_rounded_glass_boundaries": True,
    "require_interior_silhouette": True,
}

# ---------------------------------------------------------------------------
# VR-12 — Unified PBR Texture Resolution & Collection Strategy
# ---------------------------------------------------------------------------
TEXTURE_RESOLUTION_STRATEGY: Dict[str, Tuple[int, int]] = {
    "secondary_props": (256, 512),
    "standard_objects": (512, 1024),
    "hero_cinematic": (1024, 2048),
}

PBR_CHANNELS_SUPPORTED: Tuple[str, ...] = (
    "base_color",
    "roughness",
    "metallic",
    "normal",
    "ambient_occlusion",
    "height",
    "coat",
    "coat_roughness",
    "anisotropy",
    "transmission",
    "ior",
    "emission",
    "subsurface",
)

NON_COLOR_DATA_MAPS: Tuple[str, ...] = (
    "normal",
    "roughness",
    "metallic",
    "ambient_occlusion",
    "height",
)

# Maps VR-12 material collections strictly onto canonical `material_config.py` IDs
MATERIAL_COLLECTION_MAP: Dict[str, Tuple[str, ...]] = {
    "industrial": (
        "MAT_BrushedAluminum",
        "MAT_MachinedMetal",
        "MAT_DarkSteel",
        "MAT_IndustrialNavy",
        "MAT_SignatureOrange",
        "MAT_CopperConductor",
        "MAT_CircuitBoard",
        "MAT_BlackRubber",
    ),
    "automotive": (
        "MAT_AutomotivePaint",
        "MAT_AutomotiveGlass",
        "MAT_BlackRubber",
        "MAT_BrushedAluminum",
        "MAT_DarkSteel",
    ),
    "scientific": (
        "MAT_LaboratoryGlass",
        "MAT_ScientificLiquid",
        "MAT_SolarCell",
        "MAT_BatteryHousing",
        "MAT_ArchitecturalIvory",
    ),
    "architectural": (
        "MAT_ArchitecturalIvory",
        "MAT_IndustrialNavy",
        "MAT_Concrete",
        "MAT_RoadAsphalt",
        "MAT_RoadMarking",
        "MAT_RiverWater",
        "MAT_TerrainBase",
    ),
}

# ---------------------------------------------------------------------------
# VR-13 — Volumetric Light Streams & Atmospheric Classification
# ---------------------------------------------------------------------------
VOLUMETRIC_SCENE_PROFILES: Dict[str, Dict[str, object]] = {
    "industrial_environment": {
        "density": 0.004,
        "anisotropy": 0.45,
        "absorption": 0.001,
        "scattering_hex": "#DCE6F2",
        "bounds_mode": "localized_box",
        "height_falloff": True,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "baked_gradient",
    },
    "mechanical_closeup": {
        "density": 0.0008,
        "anisotropy": 0.30,
        "absorption": 0.0,
        "scattering_hex": "#E8EEF5",
        "bounds_mode": "localized_box",
        "height_falloff": False,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "disabled",
    },
    "solar_installation": {
        "density": 0.0025,
        "anisotropy": 0.58,
        "absorption": 0.0005,
        "scattering_hex": "#FFF0D6",
        "bounds_mode": "localized_box",
        "height_falloff": True,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "gradient_card",
    },
    "bridge_environment": {
        "density": 0.0018,
        "anisotropy": 0.42,
        "absorption": 0.0004,
        "scattering_hex": "#C8D9EE",
        "bounds_mode": "distance_perspective",
        "height_falloff": True,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "linear_fog",
    },
    "institutional_building": {
        "density": 0.0022,
        "anisotropy": 0.48,
        "absorption": 0.0004,
        "scattering_hex": "#F7F0E4",
        "bounds_mode": "corridor_window_beam",
        "height_falloff": True,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "baked_gradient",
    },
    "scientific_laboratory": {
        "density": 0.0015,
        "anisotropy": 0.50,
        "absorption": 0.0,
        "scattering_hex": "#EDF3F8",
        "bounds_mode": "window_shaft",
        "height_falloff": True,
        "draft_enabled": False,
        "preview_enabled": False,
        "final_enabled": True,
        "mobile_mode": "disabled",
    },
}

# ---------------------------------------------------------------------------
# VR-14 — Displacement Mapping Surface Classification
# ---------------------------------------------------------------------------
DISPLACEMENT_SURFACE_REGISTRY: Dict[str, Dict[str, object]] = {
    "bridge_foundations": {"mode": "true_displacement", "height_mm": 6.0, "midlevel": 0.5, "keep_flat_contacts": True},
    "structural_concrete": {"mode": "true_displacement", "height_mm": 4.0, "midlevel": 0.5, "keep_flat_contacts": True},
    "terrain_contours": {"mode": "true_displacement", "height_mm": 35.0, "midlevel": 0.5, "keep_flat_contacts": False},
    "liquid_ripples": {"mode": "procedural_mesh_deformation", "height_mm": 5.5, "midlevel": 0.5, "keep_flat_contacts": False},
    "tire_tread": {"mode": "true_displacement", "height_mm": 4.5, "midlevel": 0.0, "keep_flat_contacts": False},
    "road_asphalt": {"mode": "bump_normal_only", "height_mm": 0.8, "midlevel": 0.5, "keep_flat_contacts": True},
    "workshop_floor": {"mode": "bump_normal_only", "height_mm": 0.5, "midlevel": 0.5, "keep_flat_contacts": True},
    "mounting_pads": {"mode": "geometry_only_flat", "height_mm": 0.0, "midlevel": 0.5, "keep_flat_contacts": True},
    "piston_travel_walls": {"mode": "geometry_only_flat", "height_mm": 0.0, "midlevel": 0.5, "keep_flat_contacts": True},
    "automotive_body_paint": {"mode": "geometry_only_flat", "height_mm": 0.0, "midlevel": 0.5, "keep_flat_contacts": True},
    "machined_metals": {"mode": "bump_normal_only", "height_mm": 0.25, "midlevel": 0.5, "keep_flat_contacts": True},
}

# ---------------------------------------------------------------------------
# VR-15 — Scale-Dependent Micro-Bevel Table (meters)
# ---------------------------------------------------------------------------
MICRO_BEVEL_WIDTHS_M: Dict[str, Dict[str, object]] = {
    "electronics": {"width_m": 0.0006, "segments": 2, "angle_limit_deg": 32.0, "preserve_attachment_spacing": True},
    "robot_housing": {"width_m": 0.0050, "segments": 3, "angle_limit_deg": 30.0, "preserve_attachment_spacing": True},
    "engine": {"width_m": 0.0022, "segments": 2, "angle_limit_deg": 30.0, "preserve_attachment_spacing": True},
    "automotive": {"width_m": 0.0035, "segments": 3, "angle_limit_deg": 28.0, "preserve_attachment_spacing": True},
    "architecture": {"width_m": 0.0120, "segments": 2, "angle_limit_deg": 35.0, "preserve_attachment_spacing": True},
    "laboratory": {"width_m": 0.0018, "segments": 2, "angle_limit_deg": 30.0, "preserve_attachment_spacing": True},
}

# ---------------------------------------------------------------------------
# VR-16 — Anisotropic Grain & Directional Reflection Specs
# ---------------------------------------------------------------------------
ANISOTROPIC_GRAIN_SPECS: Dict[str, Dict[str, object]] = {
    "MAT_BrushedAluminum": {"pattern": "brushed_linear", "strength": 0.42, "rotation": 0.25, "scale": 64.0, "enabled": True},
    "MAT_MachinedMetal": {"pattern": "brushed_linear", "strength": 0.35, "rotation": 0.0, "scale": 85.0, "enabled": True},
    "MAT_PolishedPiston": {"pattern": "circular_machining", "strength": 0.55, "rotation": 0.0, "scale": 96.0, "enabled": True},
    "flywheel_face": {"pattern": "circular_machining", "strength": 0.48, "rotation": 0.0, "scale": 72.0, "enabled": True},
    "wheel_hub": {"pattern": "circular_machining", "strength": 0.44, "rotation": 0.0, "scale": 68.0, "enabled": True},
    "crankshaft_journal": {"pattern": "circular_machining", "strength": 0.50, "rotation": 0.0, "scale": 92.0, "enabled": True},
    "crankshaft_web": {"pattern": "isotropic_cast", "strength": 0.0, "rotation": 0.0, "scale": 28.0, "enabled": False},
    # Strictly non-anisotropic painted coating
    "MAT_SignatureOrange": {"pattern": "dielectric_coat", "strength": 0.0, "rotation": 0.0, "scale": 0.0, "enabled": False},
}

# ---------------------------------------------------------------------------
# VR-17 — Global Illumination & Indirect Bounce Strategy
# ---------------------------------------------------------------------------
GI_ENGINE_STRATEGIES: Dict[str, Dict[str, object]] = {
    "CYCLES_CPU_REF": {
        "physically_path_traced": True,
        "max_bounces": 6,
        "diffuse_bounces": 3,
        "glossy_bounces": 3,
        "transmission_bounces": 6,
        "use_denoising": True,
        "usage": "Reference verification frames (low-res) & EI-28 evaluation only.",
    },
    "EEVEE_APPROX": {
        "physically_path_traced": False,
        "method": "irradiance_volume_and_area_fill",
        "probe_blend_m": 0.45,
        "use_screen_raytracing_in_final": True,
        "usage": "Default fast iteration & FINAL_EEVEE profile (never labeled path tracing).",
    },
    "THREEJS_REALTIME": {
        "physically_path_traced": False,
        "method": "pmrem_environment_hemisphere_and_fill",
        "dynamic_multibounce": False,
        "usage": "Homepage R3F scenes (EI-02, HP-01, HP-03).",
    },
}

COLOR_BOUNCE_GUIDELINES: Dict[str, str] = {
    "robot_housing": "Subtle warm orange bounce near elbow/workstation only (no global tint).",
    "studio_floor": "Restrained Warm Ivory bounce into lower chassis & underbody cavities.",
    "backdrop": "Cool Deep Navy grazing fill separating metallic silhouettes.",
}

# ---------------------------------------------------------------------------
# VR-18 — Reflection Probe Zones & SSR Fallback Policy
# ---------------------------------------------------------------------------
REFLECTION_PROBE_ZONES: Dict[str, Dict[str, object]] = {
    "PROBE_MechanicalWorkstation": {"anchor": "ENGINE_ASSEMBLY_CENTER", "radius_m": 4.2, "resolution": 256, "blend_m": 0.5},
    "PROBE_VehicleAssembly": {"anchor": "VEHICLE_CHASSIS_CENTER", "radius_m": 5.5, "resolution": 512, "blend_m": 0.6},
    "PROBE_AutomotiveStudio": {"anchor": "VEHICLE_EXIT", "radius_m": 6.0, "resolution": 512, "blend_m": 0.6},
    "PROBE_SolarInstallation": {"anchor": "SOLAR_ARRAY_CENTER", "radius_m": 4.8, "resolution": 256, "blend_m": 0.5},
    "PROBE_InstitutionalEntrance": {"anchor": "LAB_ENTRANCE", "radius_m": 9.0, "resolution": 256, "blend_m": 0.8},
    "PROBE_LaboratoryInterior": {"anchor": "LAB_WORKBENCH", "radius_m": 4.0, "resolution": 512, "blend_m": 0.4},
}

SSR_POLICY: Dict[str, object] = {
    "enabled_in_draft": False,
    "enabled_in_preview": False,
    "enabled_in_final_eevee": True,
    "enabled_in_threejs_realtime": False,
    "fallback_method": "pmrem_or_cubemap_probe",
    "known_limitations": (
        "Off-screen objects disappear from SSR.",
        "Edge fade-out near viewport borders.",
        "Occluded back-faces are absent.",
    ),
}

# ---------------------------------------------------------------------------
# VR-19 — 14 Named Focus Targets (reusing existing SCENE_ANCHORS verbatim)
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class FocusTargetSpec:
    name: str
    anchor_id: str
    shot_code: str
    fstop_range: Tuple[float, float]
    notes: str


FOCUS_TARGET_SPECS: Tuple[FocusTargetSpec, ...] = (
    FocusTargetSpec("FOCUS_PROCESSOR", "PCB_CENTER", "S01", (4.0, 6.3), "Opening electronics macro subject."),
    FocusTargetSpec("FOCUS_SIGNAL_PATH", "PCB_CENTER", "S01", (4.5, 8.0), "Follows active orange signal trace toward robot harness."),
    FocusTargetSpec("FOCUS_ROBOT_GRIPPER", "ROBOT_BASE", "S02", (5.6, 8.0), "Keeps gripper jaws & handled object sharp."),
    FocusTargetSpec("FOCUS_ENGINE_BLOCK", "ENGINE_ASSEMBLY_CENTER", "S02", (5.6, 11.0), "Exploded assembly readability across block & liners."),
    FocusTargetSpec("FOCUS_CRANKSHAFT", "ENGINE_ASSEMBLY_CENTER", "S02", (5.6, 8.0), "Rotating crankshaft journals & main bearings."),
    FocusTargetSpec("FOCUS_PISTON", "ENGINE_ASSEMBLY_CENTER", "S02", (5.6, 8.0), "Reciprocating piston & connecting rod pair."),
    FocusTargetSpec("FOCUS_ENGINE_LIFT", "ENGINE_INSTALL_TARGET", "S02", (5.6, 9.0), "Robotic transfer into vehicle engine bay."),
    FocusTargetSpec("FOCUS_BATTERY", "BATTERY_CHARGING_STATION", "S04", (5.6, 8.0), "Solar charging dock & removable traction pack."),
    FocusTargetSpec("FOCUS_VEHICLE_HEADLIGHT", "VEHICLE_CHASSIS_CENTER", "S06", (4.0, 8.0), "Vehicle activation & exterior reveal."),
    FocusTargetSpec("FOCUS_BRIDGE", "BRIDGE_MIDPOINT", "S07", (8.0, 16.0), "Broad architectural depth across bridge span."),
    FocusTargetSpec("FOCUS_STUDENT", "VEHICLE_STOP_POINT", "S08", (4.5, 8.0), "Institutional arrival & student walk to lab."),
    FocusTargetSpec("FOCUS_LAB_INSTRUMENT", "LAB_WORKBENCH", "S09", (4.0, 6.3), "Laboratory bench & pipette positioning."),
    FocusTargetSpec("FOCUS_DROPLET", "BEAKER_CENTER", "S09", (4.0, 5.6), "Macro droplet release above beaker rim."),
    FocusTargetSpec("FOCUS_BEAKER_SURFACE", "BRANDING_TRANSITION_TARGET", "S10", (4.0, 6.3), "Liquid impact ripple -> branding handoff."),
)

APERTURE_RANGES_BY_SHOT_TYPE: Dict[str, Tuple[float, float]] = {
    "electronics": (4.0, 8.0),
    "mechanical": (5.6, 11.0),
    "vehicle": (4.0, 8.0),
    "architectural": (8.0, 16.0),
    "scientific_macro": (4.0, 5.6),
}

# ---------------------------------------------------------------------------
# VR-20 — Subsurface Scattering, Skin, Textile & Optical Liquid Distinction
# ---------------------------------------------------------------------------
SSS_MATERIAL_PRESETS: Dict[str, Dict[str, object]] = {
    "MAT_StudentSkin": {
        "subsurface_weight": 0.18,
        "subsurface_scale": 0.008,
        "subsurface_radius_rgb": (1.0, 0.36, 0.18),
        "roughness": 0.48,
        "specular_ior_level": 0.42,
        "metallic": 0.0,
        "status": "PREPARED_FOR_EI_22_23",
    },
    "MAT_TranslucentIndicatorCap": {
        "subsurface_weight": 0.22,
        "subsurface_scale": 0.004,
        "subsurface_radius_rgb": (1.0, 0.55, 0.22),
        "roughness": 0.28,
        "specular_ior_level": 0.50,
        "metallic": 0.0,
        "status": "PREPARED_FOR_FUTURE_MODULE",
    },
    "MAT_CloudyLiquidOptIn": {
        "subsurface_weight": 0.14,
        "subsurface_scale": 0.012,
        "subsurface_radius_rgb": (1.0, 0.65, 0.28),
        "roughness": 0.08,
        "metallic": 0.0,
        "status": "OPT_IN_ONLY_NOT_DEFAULT_WATER",
    },
}

# Materials strictly forbidden from using Subsurface Scattering
SSS_EXCLUSION_LIST: Tuple[str, ...] = (
    "MAT_BrushedAluminum",
    "MAT_MachinedMetal",
    "MAT_DarkSteel",
    "MAT_AutomotivePaint",
    "MAT_Concrete",
    "MAT_BlackRubber",
    "MAT_LaboratoryGlass",
    "MAT_AutomotiveGlass",
    "MAT_CircuitBoard",
    "MAT_CopperConductor",
    "MAT_SignatureOrange",
)

TEXTILE_MATERIAL_PRESETS: Dict[str, Dict[str, object]] = {
    "MAT_StudentClothing": {"roughness": 0.86, "sheen_weight": 0.38, "sheen_roughness": 0.62, "metallic": 0.0, "sss_weight": 0.0},
    "MAT_LabCoat": {"roughness": 0.82, "sheen_weight": 0.45, "sheen_roughness": 0.55, "metallic": 0.0, "sss_weight": 0.0},
}

LIQUID_OPTICS_DISTINCTION: Dict[str, str] = {
    "clear_lab_glass": "Transmission + reflection (IOR 1.50, thin wall thickness, ZERO SSS).",
    "clear_water_liquid": "Transmission + refraction (IOR 1.33, gentle ripples, ZERO SSS).",
    "cloudy_scientific_liquid": "Restrained volumetric/SSS scattering ONLY when explicitly requested.",
}
