"""Offline validator for Advanced Refinement Batch 02 (AR-06..AR-15, zero `bpy`)."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.ar_batch02_config import (
    AR06_LIQUID_SPEC,
    AR07_GLASS_PRESETS,
    AR08_ELECTRICAL_ACTIVATION,
    AR09_ROBOTICS_PRECISION,
    AR10_AUTOMOTIVE_DETAILING,
    AR11_PARTICLE_SYSTEMS,
    AR12_HUMAN_MOVEMENT,
    AR13_COLOR_GRADE_MANIFEST,
    AR14_TRANSITIONS,
    AR15_GPU_BENCHMARK_POLICY,
    AR15_SCORECARD_20,
)


def validate_ar_batch02() -> Dict[str, object]:
    errors: List[str] = []

    if len(AR06_LIQUID_SPEC["droplet_stages"]) != 8:
        errors.append("AR-06 expected 8 droplet formation stages.")
    if abs(float(AR06_LIQUID_SPEC["water_ior"]) - 1.333) > 1e-4:
        errors.append("AR-06 water IOR must be ~1.333.")
    if abs(float(AR07_GLASS_PRESETS["borosilicate_lab_glass"]["ior"]) - 1.47) > 1e-3:
        errors.append("AR-07 borosilicate glass IOR must match 1.47 starting spec.")
    if not AR07_GLASS_PRESETS["vehicle_windshield"]["driver_visible"]:
        errors.append("AR-07 windshield must keep student driver visible.")
    if AR08_ELECTRICAL_ACTIVATION["excessive_green_neon_allowed"]:
        errors.append("AR-08 excessive green neon must stay disallowed.")
    if len(AR09_ROBOTICS_PRECISION["pickup_steps_14"]) != 14:
        errors.append("AR-09 expected 14 gripper interaction steps.")
    if AR10_AUTOMOTIVE_DETAILING["door_open_while_moving_allowed"]:
        errors.append("AR-10 door must never open while moving.")
    if len(AR10_AUTOMOTIVE_DETAILING["parking_steps_9"]) != 9:
        errors.append("AR-10 expected 9 parking steps.")
    if AR11_PARTICLE_SYSTEMS["mechanical_sparks"]["enabled"]:
        errors.append("AR-11 mechanical sparks must remain disabled for normal assembly.")
    if len(AR12_HUMAN_MOVEMENT["exit_steps_13"]) != 13:
        errors.append("AR-12 expected 13 student exit steps.")
    if AR13_COLOR_GRADE_MANIFEST["double_display_transform_allowed"]:
        errors.append("AR-13 double display transform disallowed.")
    if len(AR14_TRANSITIONS) != 14:
        errors.append("AR-14 expected 14 motivated transitions.")
    if len(AR15_SCORECARD_20) != 20:
        errors.append("AR-15 expected 20 scorecard categories.")
    if not AR15_GPU_BENCHMARK_POLICY["ei02_architectural_view_preserved"]:
        errors.append("AR-15 must preserve EI-02 Architectural View.")

    return {
        "ok": len(errors) == 0,
        "droplet_stages": len(AR06_LIQUID_SPEC["droplet_stages"]),
        "glass_presets": len(AR07_GLASS_PRESETS),
        "robot_steps": len(AR09_ROBOTICS_PRECISION["pickup_steps_14"]),
        "parking_steps": len(AR10_AUTOMOTIVE_DETAILING["parking_steps_9"]),
        "particle_systems": len(AR11_PARTICLE_SYSTEMS),
        "exit_steps": len(AR12_HUMAN_MOVEMENT["exit_steps_13"]),
        "transitions_count": len(AR14_TRANSITIONS),
        "scorecard_categories": len(AR15_SCORECARD_20),
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_ar_batch02()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
