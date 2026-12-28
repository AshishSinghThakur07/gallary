"""Batch 03 visual realism presets & final audit tables (VR-21..VR-30, zero `bpy`).

Single declarative extension alongside `config/realism_config.py`, `realism/vr_presets.py`,
and `realism/vr_batch2_presets.py`. Zero duplicate material libraries or control empties.
"""

from __future__ import annotations

from typing import Dict, Tuple

# ---------------------------------------------------------------------------
# VR-21 — Optical Materials, Transmission, IOR & Physical Glass Thickness
# ---------------------------------------------------------------------------
OPTICAL_MATERIAL_PRESETS: Dict[str, Dict[str, object]] = {
    "MAT_AutomotiveWindshield": {"base_spec": "MAT_AutomotiveGlass", "ior": 1.52, "transmission": 0.68, "roughness": 0.04, "thickness_mm": 5.5, "nested_priority": 1, "driver_visible": True},
    "MAT_AutomotiveWindow": {"base_spec": "MAT_AutomotiveGlass", "ior": 1.52, "transmission": 0.45, "roughness": 0.06, "thickness_mm": 4.0, "nested_priority": 1, "driver_visible": True},
    "MAT_HeadlightLens": {"base_spec": "MAT_LaboratoryGlass", "ior": 1.49, "transmission": 0.90, "roughness": 0.05, "thickness_mm": 4.0, "nested_priority": 1, "driver_visible": False},
    "MAT_ArchitecturalGlass": {"base_spec": "MAT_AutomotiveGlass", "ior": 1.52, "transmission": 0.60, "roughness": 0.04, "thickness_mm": 8.0, "nested_priority": 1, "driver_visible": False},
    "MAT_SolarProtectiveGlass": {"base_spec": "MAT_SolarCell", "ior": 1.50, "transmission": 0.85, "roughness": 0.08, "thickness_mm": 3.2, "nested_priority": 1, "driver_visible": False},
    "MAT_LaboratoryGlass": {"base_spec": "MAT_LaboratoryGlass", "ior": 1.50, "transmission": 0.88, "roughness": 0.04, "thickness_mm": 3.5, "nested_priority": 2, "driver_visible": False},
    "MAT_TransparentPolymer": {"base_spec": "MAT_LaboratoryGlass", "ior": 1.49, "transmission": 0.72, "roughness": 0.14, "thickness_mm": 2.5, "nested_priority": 1, "driver_visible": False},
    "MAT_ScientificLiquid": {"base_spec": "MAT_ScientificLiquid", "ior": 1.33, "transmission": 0.58, "roughness": 0.06, "thickness_mm": 0.0, "nested_priority": 3, "driver_visible": False},
}

# ---------------------------------------------------------------------------
# VR-22 — Contact Shadows & Physical Grounding Audit (12 required pairs)
# ---------------------------------------------------------------------------
CONTACT_SHADOW_RELATIONSHIPS: Dict[str, Dict[str, object]] = {
    "processor_to_socket": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 0.5, "method": "local_ao_and_area_key"},
    "pcb_components": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 0.3, "method": "local_ao"},
    "robot_mounting_base": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 1.0, "method": "rail_bolted_contact_shadow"},
    "robot_joint_connections": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 0.8, "method": "mechanical_clevis_shadow"},
    "gripper_to_object": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 1.0, "method": "dynamic_CHILD_OF_shadow"},
    "engine_to_workstation": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 1.5, "method": "dynamic_key_shadow"},
    "piston_and_connecting_rod": {"status": "IMPLEMENTED_CONFIG", "gap_tolerance_mm": 0.2, "method": "exact_slider_crank_EI09"},
    "battery_installation": {"status": "PREPARED_FOR_EI_14_15", "gap_tolerance_mm": 1.5, "method": "dynamic_shadow"},
    "vehicle_tires_to_road": {"status": "PREPARED_FOR_EI_11", "gap_tolerance_mm": 1.0, "method": "underbody_and_wheel_contact"},
    "bridge_supports": {"status": "PREPARED_FOR_EI_18_19", "gap_tolerance_mm": 2.0, "method": "pier_ao_and_sun_shadow"},
    "student_feet_to_floor": {"status": "PREPARED_FOR_EI_22_23", "gap_tolerance_mm": 1.0, "method": "dynamic_key_shadow"},
    "beaker_to_workbench": {"status": "PREPARED_FOR_EI_24_25", "gap_tolerance_mm": 0.5, "method": "soft_refractive_shadow"},
}

# ---------------------------------------------------------------------------
# VR-23 — Micro Scratches & Clean Manufacturing Imperfections
# ---------------------------------------------------------------------------
MICRO_SCRATCH_PRESETS: Dict[str, Dict[str, object]] = {
    "piston_crown_lathe": {"pattern": "circular_machining", "depth": 0.018, "scale": 96.0, "wear_level": "new_machined"},
    "crankshaft_journal": {"pattern": "circular_machining", "depth": 0.014, "scale": 92.0, "wear_level": "precision_polished"},
    "crankshaft_web": {"pattern": "isotropic_cast", "depth": 0.028, "scale": 28.0, "wear_level": "forged_new"},
    "robot_joint_collar": {"pattern": "brushed_linear", "depth": 0.016, "scale": 64.0, "wear_level": "clean_industrial"},
    "automotive_clearcoat": {"pattern": "micro_orange_peel", "depth": 0.004, "scale": 140.0, "wear_level": "showroom_new"},
    "processor_heat_spreader": {"pattern": "brushed_linear", "depth": 0.008, "scale": 110.0, "wear_level": "clean_silicon"},
    "laboratory_glass": {"pattern": "none_clean", "depth": 0.0, "scale": 0.0, "wear_level": "optically_clean"},
}

# ---------------------------------------------------------------------------
# VR-24 — Fresnel Policy (prevent double-multiplied rim glow)
# ---------------------------------------------------------------------------
FRESNEL_POLICY: Dict[str, object] = {
    "use_native_bsdf_fresnel": True,
    "allow_double_fresnel_multiply": False,
    "preserve_driver_visibility": True,
    "metallic_vs_dielectric_split": "BSDF metallic weight controls conductor vs dielectric Fresnel.",
}

# ---------------------------------------------------------------------------
# VR-25 — Physical Light Falloff Policy
# ---------------------------------------------------------------------------
LIGHT_FALLOFF_POLICY: Dict[str, object] = {
    "localized_lights_decay": "inverse_square",
    "sun_directional_exempt": True,
    "led_indicators_emissive_only": True,
    "headlight_mode": "directional_cone_restrained_range",
    "max_dynamic_point_lights_realtime": 2,
}

# ---------------------------------------------------------------------------
# VR-26 — Camera Inertia Profiles (per shot character, zero default shake)
# ---------------------------------------------------------------------------
CAMERA_INERTIA_PROFILES: Dict[str, Dict[str, object]] = {
    "S01_electronics": {"character": "precision_macro_slider", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S02_engine": {"character": "controlled_industrial_dolly", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S03_S05_robotics": {"character": "restrained_tracking_anticipation", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S06_vehicle_reveal": {"character": "slow_automotive_product", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S07_bridge": {"character": "wide_architectural_tracking", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S08_student": {"character": "human_height_tracking", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
    "S09_S10_lab": {"character": "subtle_scientific_macro", "ease": "AUTO_CLAMPED", "shake_amp": 0.0},
}

DEFAULT_CAMERA_SHAKE_ENABLED: bool = False

# ---------------------------------------------------------------------------
# VR-27 — Secondary Motion & Physical Reaction Presets
# ---------------------------------------------------------------------------
SECONDARY_MOTION_SPECS: Dict[str, str] = {
    "robot_cable_harness": "Driven curve endpoints + subtle damped lag (no housing penetration).",
    "rigid_gripper_payload": "Zero decorative wobble on rigid mechanical clamps.",
    "engine_lift_mass": "Slow acceleration, stable attitude, deliberate settling at bay seat.",
    "vehicle_suspension": "Restrained accel squat / brake dive pitch; continuous tire-road contact.",
    "battery_lock_engagement": "Decelerated seating + latch closure; zero sparks or bounce.",
    "solar_hinge_deployment": "Damped lock settle; zero continuous oscillation.",
    "student_textiles": "Authored arm swing + coat lag (no expensive cloth sim default).",
    "laboratory_liquid": "Impact-driven damped wave ripples via `animation/liquid_motion.py`.",
}

# ---------------------------------------------------------------------------
# VR-29 — Physical Kinematics & Single Transform Ownership Rules
# ---------------------------------------------------------------------------
KINEMATICS_RULES: Dict[str, object] = {
    "single_transform_owner_enforced": True,
    "engine_slider_crank_verified_err_m": 2.7755575615628914e-17,
    "wheel_rolling_formula": "theta_rad = accumulated_distance_m / effective_wheel_radius_m",
    "robot_pick_release_stages": (
        "approach",
        "align",
        "contact",
        "grip",
        "transfer",
        "destination_align",
        "release",
        "retract",
    ),
    "bridge_construction_order": "supports_before_deck_before_vehicle",
    "student_foot_sliding_allowed": False,
}

# ---------------------------------------------------------------------------
# VR-30 — All 8 Render Profiles, Video Prep & 20-Category Final Scorecard
# ---------------------------------------------------------------------------
UNIFIED_RENDER_PROFILES: Tuple[str, ...] = (
    "DRAFT",
    "PREVIEW",
    "FINAL_EEVEE",
    "FINAL_CYCLES",
    "REAL_TIME_HIGH",
    "REAL_TIME_BALANCED",
    "REAL_TIME_LOW",
    "SVG_STATIC",
)

VIDEO_COMPRESSION_PREP: Dict[str, object] = {
    "codec_target": "H.264 MP4 + VP9 WebM (EI-28 only; NOT encoded yet)",
    "color_space": "bt709",
    "pix_fmt": "yuv420p",
    "dark_navy_banding_mitigation": "Prefer subtle 10-bit master intermediate before 8-bit CRF 18–20 encode.",
    "orange_chroma_note": "Avoid harsh bitrate starvation on luminous #FF8500 signal traces & ripples.",
    "thin_detail_note": "Preserve legibility of circuit traces, bridge cables & solar wafer separators.",
    "encoding_executed_in_vr30": False,
}

FINAL_SCORECARD_CATEGORIES: Tuple[str, ...] = (
    "mesh_quality",
    "geometric_precision",
    "material_realism",
    "surface_imperfections",
    "mechanical_accuracy",
    "physical_movement",
    "robotic_articulation",
    "lighting_quality",
    "shadow_quality",
    "reflection_quality",
    "camera_choreography",
    "atmospheric_depth",
    "scientific_visualization",
    "optical_material_behavior",
    "color_consistency",
    "temporal_stability",
    "responsive_presentation",
    "real_time_performance",
    "resource_optimization",
    "overall_visual_consistency",
)
