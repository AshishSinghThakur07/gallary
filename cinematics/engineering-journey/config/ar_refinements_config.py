"""Advanced Refinement Phase Batch 01 declarative standards (AR-01..AR-05, zero `bpy`).

Single unified extension sitting alongside `config/realism_config.py` and `realism/vr_*`.
Strictly preserves existing geometry, `material_config.py`, timelines, homepage UI,
and `EI-02` Architectural View. Zero duplicate material dictionaries.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

# ---------------------------------------------------------------------------
# AR-01 — Micro-Surface Detailing & Category-Specific Refinements
# ---------------------------------------------------------------------------
AR01_SURFACE_DETAILS: Dict[str, Dict[str, object]] = {
    "metals_robot_and_engine": {
        "base_materials": ("MAT_BrushedAluminum", "MAT_MachinedMetal", "MAT_DarkSteel"),
        "detail_layers": (
            "directional_brushed_grain",
            "fine_machining_marks",
            "beveled_edge_highlights",
            "subtle_lubrication_sheen_on_journals",
            "threaded_fastener_relief",
            "minimal_oxidation_crevices_only",
        ),
        "coord_space": "OBJECT",  # prevents texture swimming during motion
        "clean_manufactured_only": True,
    },
    "vehicle_exterior_and_interior": {
        "base_materials": ("MAT_AutomotivePaint", "MAT_AutomotiveGlass", "MAT_BlackRubber"),
        "metallic_flake_scale": 180.0,
        "metallic_flake_weight": 0.14,
        "clearcoat_weight": 0.88,
        "clearcoat_roughness": 0.05,
        "panel_gap_mm": 3.5,
        "headlight_internal_reflector": True,
        "interior_fabric_roughness": 0.84,
        "tire_tread_geometry_plus_grain": True,
    },
    "electronics_pcb": {
        "base_materials": ("MAT_CircuitBoard", "MAT_CopperConductor", "MAT_IndustrialNavy"),
        "detail_layers": (
            "copper_traces",
            "solder_joint_meniscus_beads",
            "matte_solder_mask_grain",
            "ic_pin_lead_metallic_tips",
            "connector_housing_chamfers",
            "braided_or_rubber_cable_insulation",
            "corner_mounting_screws",
        ),
        "coord_space": "OBJECT",
    },
    "architecture_and_bridge": {
        "base_materials": ("MAT_Concrete", "MAT_ArchitecturalIvory", "MAT_RoadAsphalt"),
        "detail_layers": (
            "concrete_micro_pores",
            "aggregate_variation",
            "expansion_joint_seams",
            "structural_steel_grain",
            "controlled_window_reflections",
            "subtle_formwork_lines",
        ),
        "coord_space": "OBJECT",
    },
    "laboratory_glassware": {
        "base_materials": ("MAT_LaboratoryGlass", "MAT_ScientificLiquid"),
        "detail_layers": (
            "physical_3_5mm_wall_thickness",
            "borosilicate_ior_1_50",
            "liquid_capillary_meniscus",
            "subtle_graduation_ticks",
            "optional_light_condensation_band",
        ),
        "overly_dirty_allowed": False,
    },
}

# ---------------------------------------------------------------------------
# AR-02 — Four-Stroke Engine Valvetrain & Physical Firing Order (1-3-4-2)
# ---------------------------------------------------------------------------
FOUR_STROKE_VALVETRAIN_SPEC = {
    "firing_order": (1, 3, 4, 2),
    # 720-degree (4*pi) combustion cycle start offsets per cylinder index [0..3]
    "firing_phase_deg": (0.0, 540.0, 180.0, 360.0),
    "camshaft_to_crankshaft_ratio": 0.5,  # strictly half crankshaft RPM
    "max_valve_lift_m": 0.0068,
    "piston_clearance_above_tdc_m": 0.008,  # matches EI-08 BLOCK_DECK_Z margin (+1.2 mm non-interference!)
    "intake_open_deg": 350.0,
    "intake_close_deg": 590.0,
    "exhaust_open_deg": 130.0,
    "exhaust_close_deg": 370.0,
    "flywheel_to_crankshaft_ratio": 1.0,
}

# ---------------------------------------------------------------------------
# AR-03 — Physically Motivated Lighting & Color Management Audit
# ---------------------------------------------------------------------------
AR03_LIGHTING_PROFILES: Dict[str, Dict[str, object]] = {
    "industrial_bay": {
        "key_role": "Large overhead area softbox + warm/cool contrast",
        "rim_separation": True,
        "orange_practical_energy_cap_w": 65.0,
        "subtle_overhead_shaft_density": 0.003,
        "contact_shadows": True,
    },
    "engine_closeup": {
        "moving_specular_emphasis": True,
        "internal_bore_readability": True,
        "key_angle_deg": 42.0,
    },
    "solar_outdoor": {
        "sun_azimuth_deg": 34.0,
        "sun_elevation_deg": 48.0,
        "align_shadows_to_sun": True,
        "sky_mode": "procedural_sky_with_soft_clouds",
    },
    "bridge_and_campus": {
        "sun_azimuth_deg": 34.0,
        "sun_elevation_deg": 48.0,
        "atmospheric_perspective_density": 0.0018,
        "gentle_cloud_variation": True,
    },
    "laboratory_clean": {
        "neutral_white_balance_rgb": (0.96, 0.98, 1.0),
        "glass_edge_rim_strips": True,
        "droplet_highlight_control": True,
        "overexposure_guard": True,
    },
}

AR03_COLOR_PIPELINE = {
    "view_transform": "AgX",
    "fallback": "Filmic",
    "exposure_ev": 0.0,
    "bloom_restrained": True,
    "crushed_blacks_allowed": False,
    "neon_oversaturation_allowed": False,
}

# ---------------------------------------------------------------------------
# AR-04 — Complete Lens-Matched Camera Shot List (full-frame 36mm equivalent)
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class ShotListEntry:
    code: str
    frame_start: int
    frame_end: int
    focal_mm_desktop: float
    focal_mm_mobile: float
    movement: str
    focus_target: str
    match_cut_out: str
    shutter_fraction: float


AR04_CAMERA_SHOT_LIST: Tuple[ShotListEntry, ...] = (
    ShotListEntry("M01", 1, 60, 90.0, 75.0, "precision_macro_slider", "FOCUS_PROCESSOR", "Circuit trace -> robot control cable", 0.28),
    ShotListEntry("M02", 61, 120, 42.0, 36.0, "restrained_tracking_dolly", "FOCUS_ROBOT_GRIPPER", "Robotic gripper -> engine block", 0.30),
    ShotListEntry("M03", 121, 195, 78.0, 62.0, "controlled_orbital_arc", "FOCUS_CRANKSHAFT", "Rotating crankshaft -> vehicle wheel", 0.22),
    ShotListEntry("M04", 196, 255, 45.0, 38.0, "crane_lowering_follow", "FOCUS_ENGINE_LIFT", "HV harness -> solar panel", 0.28),
    ShotListEntry("M05", 256, 315, 38.0, 32.0, "slow_dolly_reveal", "FOCUS_BATTERY", "Solar reflection -> battery indicator", 0.30),
    ShotListEntry("M06", 316, 375, 42.0, 35.0, "lateral_transfer_track", "FOCUS_BATTERY", "Battery pulse -> vehicle dashboard", 0.26),
    ShotListEntry("M07", 376, 435, 44.0, 36.0, "three_quarter_product_orbit", "FOCUS_VEHICLE_HEADLIGHT", "Headlight -> roadway ahead", 0.32),
    ShotListEntry("M08", 436, 495, 28.0, 24.0, "elevated_crane_reveal", "FOCUS_BRIDGE", "Completed bridge deck -> car entry", 0.28),
    ShotListEntry("M09", 496, 555, 30.0, 26.0, "parallel_vehicle_track", "FOCUS_BRIDGE", "Bridge roadway -> campus facade", 0.38),
    ShotListEntry("M10", 556, 615, 36.0, 30.0, "deceleration_approach_dolly", "FOCUS_STUDENT", "Campus window -> lab doorway", 0.24),
    ShotListEntry("M11", 616, 660, 42.0, 34.0, "steady_human_height_follow", "FOCUS_STUDENT", "Doorway match-cut -> lab coat", 0.24),
    ShotListEntry("M12", 661, 705, 95.0, 80.0, "macro_top_down_glide", "FOCUS_DROPLET", "Liquid ripple -> brand ring", 0.26),
    ShotListEntry("M13", 706, 750, 75.0, 65.0, "locked_editorial_settle", "FOCUS_BEAKER_SURFACE", "Navy -> Warm Ivory hero handoff", 0.0),
)

# 180-degree shutter ceiling at 30 FPS (0.5 frames), reduced selectively on fast mechanisms
AR04_MAX_SHUTTER_FRACTION: float = 0.50

# ---------------------------------------------------------------------------
# AR-05 — Industrial Bay Dressing & Outdoor Atmospheric Realism
# ---------------------------------------------------------------------------
AR05_ENVIRONMENT_DRESSING: Dict[str, Dict[str, object]] = {
    "industrial_bay": {
        "structural_beams": True,
        "overhead_light_fixtures": 4,
        "ventilation_ducts_bg": True,
        "floor_safety_lines": True,
        "background_distraction_level": "minimal_subordinate",
    },
    "outdoor_atmosphere": {
        "layered_procedural_clouds": True,
        "gentle_vegetation_wind_hz": 0.22,
        "drainage_curb_details": True,
        "vehicle_road_dust_max_particles": 24,
        "sun_direction_consistent_across_shots": True,
    },
    "laboratory_bay": {
        "stainless_fixture_accents": True,
        "organized_background_storage": True,
        "foreground_focus": "beaker_and_droplet_only",
    },
    "web_performance_rules": {
        "use_geometry_instancing": True,
        "offscreen_suspension": True,
        "reduced_mobile_particles": True,
        "preserve_ei02_architectural_view": True,
    },
}
