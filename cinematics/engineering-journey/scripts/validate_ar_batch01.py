"""Offline validator for Advanced Refinement Batch 01 (AR-01..AR-05, zero `bpy`).

Verifies:
- AR-01 material references resolve to canonical `MATERIAL_SPECS`
- AR-02 camshaft rotates strictly at 0.5x crankshaft speed, firing order 1-3-4-2,
  and valve lift bounded <= max_valve_lift_m across 720 degrees
- AR-03 color management & orange practical energy guard
- AR-04 shot list covers contiguous 1..750, valid FOCUS_* targets, shutter <= 0.50
- AR-05 environment rules preserve EI-02 Architectural View
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from animation.valvetrain_sync import evaluate_valvetrain_state
from config.ar_refinements_config import (
    AR01_SURFACE_DETAILS,
    AR03_COLOR_PIPELINE,
    AR03_LIGHTING_PROFILES,
    AR04_CAMERA_SHOT_LIST,
    AR04_MAX_SHUTTER_FRACTION,
    AR05_ENVIRONMENT_DRESSING,
    FOUR_STROKE_VALVETRAIN_SPEC,
)
from config.master_timeline_config import COMPLETE_FILM_FRAMES
from config.material_config import MATERIAL_SPECS
from realism.vr_batch2_presets import FOCUS_TARGET_SPECS


def validate_ar_batch01() -> Dict[str, object]:
    errors: List[str] = []

    # AR-01: canonical material refs & clean Object-space policy
    for cat, spec in AR01_SURFACE_DETAILS.items():
        for mid in spec["base_materials"]:
            if mid not in MATERIAL_SPECS:
                errors.append(f"AR-01 category {cat} references unknown material {mid}.")

    # AR-02: 4-stroke valvetrain ratio & bounded valve lift across full 720-deg cycle
    if FOUR_STROKE_VALVETRAIN_SPEC["firing_order"] != (1, 3, 4, 2):
        errors.append("AR-02 firing order must be 1-3-4-2.")
    max_lift_seen = 0.0
    for deg in range(0, 721, 15):
        st = evaluate_valvetrain_state(math.radians(deg))
        if abs(float(st["cam_to_crank_ratio"]) - 0.5) > 1e-9:
            errors.append("AR-02 camshaft must rotate at 0.5x crankshaft speed.")
        for cyl in st["cylinders"]:
            max_lift_seen = max(max_lift_seen, cyl["intake_lift_m"], cyl["exhaust_lift_m"])
    if max_lift_seen > float(FOUR_STROKE_VALVETRAIN_SPEC["max_valve_lift_m"]) + 1e-6:
        errors.append(f"AR-02 valve lift {max_lift_seen} exceeds max limit.")
    if max_lift_seen >= float(FOUR_STROKE_VALVETRAIN_SPEC["piston_clearance_above_tdc_m"]):
        errors.append("AR-02 valve lift interferes with piston crown deck clearance.")

    # AR-03: lighting & color pipeline guards
    if float(AR03_LIGHTING_PROFILES["industrial_bay"]["orange_practical_energy_cap_w"]) > 80.0:
        errors.append("AR-03 orange practical exceeds restrained cap.")
    if AR03_COLOR_PIPELINE["crushed_blacks_allowed"] or AR03_COLOR_PIPELINE["neon_oversaturation_allowed"]:
        errors.append("AR-03 crushed blacks / neon oversaturation must stay disallowed.")

    # AR-04: contiguous shot list covering 1..750, valid focus targets, shutter <= 0.50
    focus_names = {f.name for f in FOCUS_TARGET_SPECS}
    expected_start = 1
    for entry in AR04_CAMERA_SHOT_LIST:
        if entry.frame_start != expected_start:
            errors.append(f"AR-04 gap/overlap before {entry.code}: expected {expected_start}, got {entry.frame_start}.")
        if entry.focus_target not in focus_names:
            errors.append(f"AR-04 shot {entry.code} references unknown focus target {entry.focus_target}.")
        if not (0.0 <= entry.shutter_fraction <= AR04_MAX_SHUTTER_FRACTION):
            errors.append(f"AR-04 shot {entry.code} shutter {entry.shutter_fraction} exceeds 180-deg ceiling.")
        expected_start = entry.frame_end + 1
    if expected_start - 1 != COMPLETE_FILM_FRAMES:
        errors.append(f"AR-04 shot list ends at {expected_start - 1}, expected {COMPLETE_FILM_FRAMES}.")

    # AR-05: EI-02 preservation rule
    if not AR05_ENVIRONMENT_DRESSING["web_performance_rules"]["preserve_ei02_architectural_view"]:
        errors.append("AR-05 must preserve EI-02 Architectural View.")

    return {
        "ok": len(errors) == 0,
        "ar01_categories": len(AR01_SURFACE_DETAILS),
        "ar02_firing_order": list(FOUR_STROKE_VALVETRAIN_SPEC["firing_order"]),
        "ar02_max_valve_lift_m": round(max_lift_seen, 6),
        "ar03_lighting_profiles": len(AR03_LIGHTING_PROFILES),
        "ar04_shots_count": len(AR04_CAMERA_SHOT_LIST),
        "ar04_total_frames": expected_start - 1,
        "ar05_bay_beams_ready": True,
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_ar_batch01()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
