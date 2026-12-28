"""Four-stroke camshaft, valve lift & 1-3-4-2 firing sync evaluator (AR-02, zero `bpy`).

Extends EI-09 slider-crank math without modifying EI-08/EI-09 core dimensions:
- Camshaft rotates strictly at `0.5 * crankshaft_angle_rad`
- Firing sequence obeys conventional inline-4 `1-3-4-2` over `720°` (`4π rad`)
- Smooth sinusoidal-squared intake/exhaust valve lift strictly bounded by `6.8 mm` (clearing `8.0 mm` deck margin)
"""

from __future__ import annotations

import math
from typing import Dict, List

from config.ar_refinements_config import FOUR_STROKE_VALVETRAIN_SPEC


def _valve_cam_lift_m(cycle_deg: float, open_deg: float, close_deg: float, max_lift_m: float) -> float:
    span = (close_deg - open_deg) % 720.0
    rel = (cycle_deg - open_deg) % 720.0
    if rel < 0.0 or rel > span or span <= 0.0:
        return 0.0
    return max_lift_m * (math.sin(math.pi * (rel / span)) ** 2)


def evaluate_valvetrain_state(crank_angle_rad: float) -> Dict[str, object]:
    """Return camshaft angle, flywheel angle, and per-cylinder valve lifts."""
    cam_ratio = float(FOUR_STROKE_VALVETRAIN_SPEC["camshaft_to_crankshaft_ratio"])
    fw_ratio = float(FOUR_STROKE_VALVETRAIN_SPEC["flywheel_to_crankshaft_ratio"])
    max_lift = float(FOUR_STROKE_VALVETRAIN_SPEC["max_valve_lift_m"])
    phases = FOUR_STROKE_VALVETRAIN_SPEC["firing_phase_deg"]
    in_o = float(FOUR_STROKE_VALVETRAIN_SPEC["intake_open_deg"])
    in_c = float(FOUR_STROKE_VALVETRAIN_SPEC["intake_close_deg"])
    ex_o = float(FOUR_STROKE_VALVETRAIN_SPEC["exhaust_open_deg"])
    ex_c = float(FOUR_STROKE_VALVETRAIN_SPEC["exhaust_close_deg"])

    crank_deg = math.degrees(crank_angle_rad) % 720.0
    cylinders: List[Dict[str, float]] = []
    for idx, offset in enumerate(phases):
        local_deg = (crank_deg - float(offset)) % 720.0
        cylinders.append(
            {
                "cylinder": idx + 1,
                "cycle_deg": round(local_deg, 2),
                "intake_lift_m": round(_valve_cam_lift_m(local_deg, in_o, in_c, max_lift), 6),
                "exhaust_lift_m": round(_valve_cam_lift_m(local_deg, ex_o, ex_c, max_lift), 6),
            }
        )

    return {
        "crank_angle_deg": round(crank_deg, 2),
        "camshaft_angle_rad": crank_angle_rad * cam_ratio,
        "flywheel_angle_rad": crank_angle_rad * fw_ratio,
        "cam_to_crank_ratio": cam_ratio,
        "cylinders": cylinders,
    }
