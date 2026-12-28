"""EI-R01 pure-Python realism configuration validator & honest scorecard generator."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.material_config import MATERIAL_SPECS
from config.realism_config import (
    ANISOTROPIC_MATERIALS,
    COLOR_GRADE_CONFIG,
    CYLINDER_SEGMENTS,
    FUTURE_PRESETS,
    NOISE_SCALE_LEVELS,
    QUALITY_SCORECARD_CATEGORIES,
    REALISM_PRESET_ALIASES,
    REALISM_PROFILES,
    ROUGHNESS_RANGES,
    SHUTTER_DEFAULT,
    SHUTTER_MECHANICAL_HERO,
)
from config.shot_config import SCENE_ANCHORS
from realism.vr_batch2_presets import (
    ANISOTROPIC_GRAIN_SPECS,
    DISPLACEMENT_SURFACE_REGISTRY,
    FOCUS_TARGET_SPECS,
    LOD_PROFILES,
    MATERIAL_COLLECTION_MAP,
    REFLECTION_PROBE_ZONES,
    SSS_EXCLUSION_LIST,
    SSS_MATERIAL_PRESETS,
    VOLUMETRIC_SCENE_PROFILES,
)
from config.fluid_config import EI26_HANDOFF_CONTRACT
from realism.vr_batch3_presets import (
    CONTACT_SHADOW_RELATIONSHIPS,
    DEFAULT_CAMERA_SHAKE_ENABLED,
    FINAL_SCORECARD_CATEGORIES,
    FRESNEL_POLICY,
    LIGHT_FALLOFF_POLICY,
    OPTICAL_MATERIAL_PRESETS,
    UNIFIED_RENDER_PROFILES,
    VIDEO_COMPRESSION_PREP,
)


def validate_realism_system() -> Dict[str, object]:
    errors: List[str] = []

    for alias, base_id in REALISM_PRESET_ALIASES.items():
        if base_id not in MATERIAL_SPECS:
            errors.append(f"Realism preset alias {alias} points to unknown base {base_id}.")

    for key, (lo, hi) in ROUGHNESS_RANGES.items():
        if not (0.0 <= lo < hi <= 1.0):
            errors.append(f"Invalid roughness range for {key}: ({lo}, {hi})")

    if not (0.15 <= SHUTTER_MECHANICAL_HERO < SHUTTER_DEFAULT <= 0.5):
        errors.append("Shutter fractions must stay restrained (hero < default <= 0.5).")

    if FUTURE_PRESETS["particles"]["allow_manufacturing_sparks"]:
        errors.append("Normal manufacturing actions must not emit fault sparks.")

    for pid in ("DRAFT", "PREVIEW", "FINAL_EEVEE", "FINAL_CYCLES"):
        if pid not in REALISM_PROFILES:
            errors.append(f"Missing render profile: {pid}")

    if REALISM_PROFILES["DRAFT"].use_volumetrics or REALISM_PROFILES["PREVIEW"].use_volumetrics:
        errors.append("Volumetrics must stay disabled in DRAFT and PREVIEW profiles.")

    if COLOR_GRADE_CONFIG["film_grain_enabled"] or COLOR_GRADE_CONFIG["chromatic_aberration_enabled"]:
        errors.append("Heavy film grain / chromatic aberration must remain disabled.")

    # Batch 02 (VR-11..VR-20) consistency validations
    for col_name, mat_ids in MATERIAL_COLLECTION_MAP.items():
        for mid in mat_ids:
            if mid not in MATERIAL_SPECS:
                errors.append(f"VR-12 collection {col_name} references unknown material {mid}.")

    for sc_name, prof in VOLUMETRIC_SCENE_PROFILES.items():
        if prof["draft_enabled"] or prof["preview_enabled"]:
            errors.append(f"VR-13 volumetric scene {sc_name} must stay OFF in DRAFT/PREVIEW.")

    for protected in ("mounting_pads", "piston_travel_walls", "automotive_body_paint"):
        if DISPLACEMENT_SURFACE_REGISTRY[protected]["height_mm"] != 0.0:
            errors.append(f"VR-14 protected surface {protected} must keep zero displacement.")

    if ANISOTROPIC_GRAIN_SPECS["MAT_SignatureOrange"]["enabled"]:
        errors.append("VR-16 MAT_SignatureOrange painted housing must stay non-anisotropic.")

    for probe_name, probe in REFLECTION_PROBE_ZONES.items():
        if probe["anchor"] not in SCENE_ANCHORS:
            errors.append(f"VR-18 reflection probe {probe_name} references unknown anchor {probe['anchor']}.")

    if len(FOCUS_TARGET_SPECS) != 14:
        errors.append(f"VR-19 expected 14 named focus targets, got {len(FOCUS_TARGET_SPECS)}.")
    for ft in FOCUS_TARGET_SPECS:
        if ft.anchor_id not in SCENE_ANCHORS:
            errors.append(f"VR-19 focus target {ft.name} references unknown anchor {ft.anchor_id}.")

    for excl in SSS_EXCLUSION_LIST:
        if excl in SSS_MATERIAL_PRESETS:
            errors.append(f"VR-20 excluded non-SSS material {excl} appears in SSS_MATERIAL_PRESETS.")

    # Batch 03 (VR-21..VR-30) consistency validations
    for opt_name, spec in OPTICAL_MATERIAL_PRESETS.items():
        base_id = str(spec["base_spec"])
        if base_id not in MATERIAL_SPECS:
            errors.append(f"VR-21 optical preset {opt_name} references unknown base {base_id}.")
        ior = float(spec["ior"])
        if not (1.30 <= ior <= 1.60):
            errors.append(f"VR-21 optical preset {opt_name} has out-of-range IOR {ior}.")

    if FRESNEL_POLICY["allow_double_fresnel_multiply"]:
        errors.append("VR-24 double-multiplied Fresnel must stay disabled.")
    if DEFAULT_CAMERA_SHAKE_ENABLED:
        errors.append("VR-26 default camera shake must remain disabled.")
    if LIGHT_FALLOFF_POLICY["max_dynamic_point_lights_realtime"] > 4:
        errors.append("VR-25 real-time dynamic point light budget exceeded.")
    if EI26_HANDOFF_CONTRACT.transition_target_anchor not in SCENE_ANCHORS:
        errors.append("VR-28 handoff target anchor missing from SCENE_ANCHORS.")
    if len(UNIFIED_RENDER_PROFILES) != 8:
        errors.append(f"VR-30 expected 8 unified render profiles, got {len(UNIFIED_RENDER_PROFILES)}.")
    if len(FINAL_SCORECARD_CATEGORIES) != 20:
        errors.append(f"VR-30 expected 20 final scorecard categories, got {len(FINAL_SCORECARD_CATEGORIES)}.")
    if VIDEO_COMPRESSION_PREP["encoding_executed_in_vr30"]:
        errors.append("VR-30 must not execute final video encoding prematurely.")

    scorecard = {cat: "NOT VERIFIED (no Blender render)" for cat in QUALITY_SCORECARD_CATEGORIES}

    return {
        "ok": len(errors) == 0,
        "preset_aliases_count": len(REALISM_PRESET_ALIASES),
        "anisotropic_materials_count": len(ANISOTROPIC_MATERIALS),
        "noise_tiers": list(NOISE_SCALE_LEVELS.keys()),
        "cylinder_tiers": list(CYLINDER_SEGMENTS.keys()),
        "lod_tiers": list(LOD_PROFILES.keys()),
        "volumetric_scenes_count": len(VOLUMETRIC_SCENE_PROFILES),
        "reflection_probes_count": len(REFLECTION_PROBE_ZONES),
        "focus_targets_count": len(FOCUS_TARGET_SPECS),
        "sss_presets_count": len(SSS_MATERIAL_PRESETS),
        "optical_presets_count": len(OPTICAL_MATERIAL_PRESETS),
        "contact_pairs_count": len(CONTACT_SHADOW_RELATIONSHIPS),
        "unified_profiles_count": len(UNIFIED_RENDER_PROFILES),
        "final_scorecard_categories_count": len(FINAL_SCORECARD_CATEGORIES),
        "render_profiles": list(REALISM_PROFILES.keys()),
        "scorecard_categories_count": len(scorecard),
        "scorecard_status": "ALL_NOT_VERIFIED_PENDING_BLENDER_RENDER",
        "errors": errors,
    }


if __name__ == "__main__":
    result = validate_realism_system()
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["ok"] else 1)
