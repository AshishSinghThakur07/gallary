"""Advanced Refinement Phase Batch 02 declarative standards (AR-06..AR-15, zero `bpy`).

Completes the full 75-prompt engineering specification (EI-01..30 + VR-01..30 + AR-01..15)
without duplicating `config/material_config.py`, `config/fluid_config.py`, or existing rigs.
"""

from __future__ import annotations

from typing import Dict, Tuple

# ---------------------------------------------------------------------------
# AR-06 — Advanced Liquid Simulation (8-stage droplet, IOR 1.333, wall reflection)
# ---------------------------------------------------------------------------
AR06_LIQUID_SPEC: Dict[str, object] = {
    "solver_choice": "OPTION_B_PROCEDURAL_MESH_WITH_MANTAFLOW_OPT_IN",
    "water_ior": 1.333,
    "droplet_stages": (
        "accumulate_at_tip",
        "surface_tension_hold",
        "gravity_stretch",
        "narrowing_neck",
        "pinch_separation",
        "falling_oscillation",
        "approach_surface",
        "proportional_impact_and_rebound",
    ),
    "include_wall_reflected_waves": True,
    "include_microbubbles": True,
    "volume_conservation": True,
    "stylized_orange_reaction_only": True,
    "cache_dir_relative": "cinematics/engineering-journey/exports/caches/fluid",
}

# ---------------------------------------------------------------------------
# AR-07 — Glass, Transparency & Physical Refractive Indices
# ---------------------------------------------------------------------------
AR07_GLASS_PRESETS: Dict[str, Dict[str, object]] = {
    "water_liquid": {"ior": 1.333, "wall_thickness_mm": 0.0, "driver_visible": False},
    "borosilicate_lab_glass": {"ior": 1.47, "wall_thickness_mm": 3.5, "graduations_attached": True, "driver_visible": False},
    "vehicle_windshield": {"ior": 1.52, "wall_thickness_mm": 5.5, "driver_visible": True},
    "vehicle_side_windows": {"ior": 1.50, "wall_thickness_mm": 4.0, "driver_visible": True},
    "solar_protective_glass": {"ior": 1.50, "wall_thickness_mm": 3.2, "cells_visible": True},
    "architectural_glazing": {"ior": 1.52, "wall_thickness_mm": 8.0, "preserve_ei02": True},
    "acrylic_headlight_cover": {"ior": 1.49, "wall_thickness_mm": 4.0, "driver_visible": False},
}

# ---------------------------------------------------------------------------
# AR-08 — Electrical Energy Flow & Circuit Startup Sequence
# ---------------------------------------------------------------------------
AR08_ELECTRICAL_ACTIVATION: Dict[str, object] = {
    "circuit_startup_steps": (
        "main_power_indicator",
        "controller_initialization",
        "circuit_path_illumination",
        "sensor_indicators",
        "motor_controller_online",
        "robotic_arm_signal_handoff",
    ),
    "battery_cutaway_features": (
        "modular_cell_groups",
        "protective_enclosure",
        "busbars",
        "electrical_connectors",
        "cooling_channels",
        "bms_electronics",
        "mounting_points",
        "insulated_cables",
    ),
    "excessive_green_neon_allowed": False,
    "activate_vehicle_strictly_after_battery_secured": True,
    "time_compressed_demo_only": True,
}

# ---------------------------------------------------------------------------
# AR-09 — Robotic Precision & 14-Step Gripper Interaction Contract
# ---------------------------------------------------------------------------
AR09_ROBOTICS_PRECISION: Dict[str, object] = {
    "axes_count": 6,
    "motion_profile": "jerk_limited_smooth_acceleration",
    "heavy_payload_slower_than_electronics": True,
    "pickup_steps_14": (
        "approach_component",
        "align_gripper_orientation",
        "open_gripper",
        "lower_to_contact_points",
        "close_jaws",
        "confirm_contact",
        "attach_to_tool_hierarchy",
        "lift_vertically",
        "transport_component",
        "align_install_position",
        "lower_component",
        "secure_component",
        "release_gripper",
        "retract_safely",
    ),
    "engine_tool_separate_from_pcb_gripper": True,
    "battery_tool_supports_underneath": True,
    "world_transform_preserved_on_attach_release": True,
}

# ---------------------------------------------------------------------------
# AR-10 — Automotive Detailing & 9-Step Safe Parking Sequence
# ---------------------------------------------------------------------------
AR10_AUTOMOTIVE_DETAILING: Dict[str, object] = {
    "parking_steps_9": (
        "gradual_deceleration",
        "controlled_steering_adjust",
        "approach_parking_spot",
        "brake_lights_activate",
        "complete_stop",
        "suspension_settles",
        "enter_parked_state",
        "door_unlocked_for_open",
        "student_exits",
    ),
    "door_open_while_moving_allowed": False,
    "wheel_rotation_formula": "theta_rad = travel_distance_m / effective_tire_radius_m",
    "interior_elements": (
        "steering_wheel",
        "dashboard",
        "instrument_cluster",
        "seats_and_headrests",
        "center_console",
        "floor_and_pedals",
        "door_panels",
        "seatbelts",
    ),
}

# ---------------------------------------------------------------------------
# AR-11 — Selective Particle Systems (strictly zero fault sparks in assembly)
# ---------------------------------------------------------------------------
AR11_PARTICLE_SYSTEMS: Dict[str, Dict[str, object]] = {
    "industrial_dust": {"enabled": True, "max_count": 120, "sparks": False},
    "airborne_ambient": {"enabled": True, "max_count": 60, "sparks": False},
    "mechanical_sparks": {"enabled": False, "max_count": 0, "sparks": True, "note": "Only for welding/grinding; NONE in EI assembly."},
    "road_dust": {"enabled": True, "max_count": 24, "sparks": False},
    "laboratory_microbubbles": {"enabled": True, "max_count": 18, "sparks": False},
    "liquid_droplets": {"enabled": True, "max_count": 1, "sparks": False},
    "atmospheric_haze": {"enabled": True, "max_count": 1, "sparks": False},
    "brand_reveal_particles": {"enabled": True, "max_count": 28, "sparks": False},
}

# ---------------------------------------------------------------------------
# AR-12 — Human Movement & 13-Step RHD Exit Sequence
# ---------------------------------------------------------------------------
AR12_HUMAN_MOVEMENT: Dict[str, object] = {
    "exit_steps_13": (
        "vehicle_complete_stop",
        "look_toward_door",
        "release_seatbelt",
        "hand_reaches_handle",
        "door_opens_on_hinge",
        "torso_rotates_to_exit",
        "first_foot_grounds",
        "weight_shifts_forward",
        "rise_from_seat",
        "second_foot_exits",
        "stabilize_posture",
        "hand_closes_door",
        "turn_toward_lab",
    ),
    "stride_coupled_no_foot_sliding": True,
    "match_cut_lab_ppe": True,
    "compact_preloader_uses_curated_cuts_only": True,
}

# ---------------------------------------------------------------------------
# AR-13 — Cinematic Color Grading & Website Color Match
# ---------------------------------------------------------------------------
AR13_COLOR_GRADE_MANIFEST: Dict[str, object] = {
    "view_transform": "AgX",
    "fallback_view_transform": "Filmic",
    "double_display_transform_allowed": False,
    "export_colorspace": "bt709_sdr",
    "aggressive_teal_orange_allowed": False,
    "brand_hex_targets": {
        "deep_navy": "#101B35",
        "warm_ivory": "#F7F4EC",
        "signature_orange": "#FF8500",
    },
    "html_overlay_exact_hex_handoff": True,
}

# ---------------------------------------------------------------------------
# AR-14 — All 14 Seamless Motivated Cinematic Transitions
# ---------------------------------------------------------------------------
AR14_TRANSITIONS: Tuple[Tuple[str, str, str], ...] = (
    ("T01", "circuit_to_robotics", "Follow activation pulse along trace into robot cable"),
    ("T02", "robotics_to_mechanical", "Gripper component passes foreground revealing engine"),
    ("T03", "piston_to_engine_assembly", "Pull back from piston macro to block & lift rig"),
    ("T04", "engine_to_solar", "Reflected highlight on metal matches sunlight on PV panel"),
    ("T05", "solar_to_battery", "Energy trace links PV cells to charging controller"),
    ("T06", "battery_to_vehicle", "Track robotic battery fixture lowering into open bay"),
    ("T07", "vehicle_assembly_to_road", "Stationary mounted wheel matches first rolling turn"),
    ("T08", "road_to_civil_bridge", "Bridge piers act as foreground wipe revealing span"),
    ("T09", "bridge_to_campus", "Tower column wipe reveals institutional facade"),
    ("T10", "vehicle_to_student", "Camera settles on RHD door as student exits"),
    ("T11", "student_to_laboratory", "Doorway match-cut with daylight-to-lab exposure shift"),
    ("T12", "laboratory_to_beaker", "Focus pull from student onto workbench beaker"),
    ("T13", "beaker_to_branding", "Expanding circular ripple resolves to orange accent"),
    ("T14", "branding_to_homepage", "Exact Navy -> Warm Ivory handoff to HeroSection"),
)

# ---------------------------------------------------------------------------
# AR-15 — GPU Optimization Targets & 20-Category Final Visual Scorecard
# ---------------------------------------------------------------------------
AR15_GPU_BENCHMARK_POLICY: Dict[str, object] = {
    "dev_hardware_ref": "ASUS Vivobook 16 (i5-13420H / 15.6 GB RAM / Intel UHD Graphics)",
    "mobile_hardware_ref": "Entry/mid-range Android (POCO C75 class)",
    "offline_vs_realtime_strictly_separated": True,
    "adaptive_tiers": ("HIGH", "BALANCED", "LOW", "FALLBACK"),
    "dpr_ranges": {
        "desktop_high": (1.5, 2.0),
        "desktop_balanced": (1.0, 1.5),
        "mobile": (1.0, 1.5),
        "low_perf": (0.75, 1.0),
    },
    "target_metrics": {
        "desktop_fps": 60,
        "mobile_fps_min": 30,
        "desktop_frame_budget_ms": 16.67,
        "mobile_frame_budget_ms": 33.33,
        "lcp_sec_max": 2.5,
        "cls_max": 0.1,
        "inp_ms_max": 200.0,
    },
    "ei02_architectural_view_preserved": True,
}

AR15_SCORECARD_20: Tuple[str, ...] = (
    "geometry_quality",
    "material_realism",
    "mechanical_accuracy",
    "robotic_movement",
    "vehicle_dynamics",
    "electrical_visualization",
    "liquid_simulation",
    "glass_realism",
    "human_animation",
    "particle_realism",
    "environmental_depth",
    "cinematic_lighting",
    "camera_movement",
    "color_grading",
    "scene_continuity",
    "brand_integration",
    "homepage_animation_quality",
    "mobile_performance",
    "accessibility",
    "overall_production_readiness",
)
