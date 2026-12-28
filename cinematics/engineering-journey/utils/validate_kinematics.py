"""Numerical slider-crank validation suite evaluating 0..360 deg in 45 deg increments.

Usage:
    python cinematics/engineering-journey/utils/validate_kinematics.py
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

from config.engine_config import (
    BDC_PIN_Z,
    CONNECTING_ROD_LEN_M,
    CRANK_RADIUS_M,
    TDC_PIN_Z,
)
from utils.mechanical_math import solve_engine_state

TEST_ANGLES_DEG = (0, 45, 90, 135, 180, 225, 270, 315, 360)
TOLERANCE_M = 1e-9


def run_validation() -> Dict[str, object]:
    errors: List[str] = []
    max_rod_err = 0.0
    table: List[Dict[str, object]] = []
    p1_zs: List[float] = []

    states_by_deg = {}
    for deg in TEST_ANGLES_DEG:
        theta = math.radians(deg)
        cyls = solve_engine_state(theta)
        states_by_deg[deg] = cyls
        p1_zs.append(cyls[0].wrist_pin_z)

        for c in cyls:
            for val in (c.crankpin_x, c.crankpin_z, c.wrist_pin_z, c.rod_angle_y_rad, c.rod_length_check_m):
                if math.isnan(val) or math.isinf(val):
                    errors.append(f"NaN/Inf detected at {deg} deg cyl {c.index}.")
            rod_err = abs(c.rod_length_check_m - CONNECTING_ROD_LEN_M)
            max_rod_err = max(max_rod_err, rod_err)
            if rod_err > TOLERANCE_M:
                errors.append(f"Rod length drift {rod_err:.3e}m at {deg} deg cyl {c.index}.")

            # Verify exact geometric small-end tip matches cylinder axis X=0 & wrist_pin_z
            tip_x = c.crankpin_x + CONNECTING_ROD_LEN_M * math.sin(c.rod_angle_y_rad)
            tip_z = c.crankpin_z + CONNECTING_ROD_LEN_M * math.cos(c.rod_angle_y_rad)
            if abs(tip_x) > TOLERANCE_M or abs(tip_z - c.wrist_pin_z) > TOLERANCE_M:
                errors.append(f"Rod tip mismatch at {deg} deg cyl {c.index}: ({tip_x:.2e}, {tip_z - c.wrist_pin_z:.2e}).")

        # Opposing pair symmetry: P1==P4 and P2==P3
        if abs(cyls[0].wrist_pin_z - cyls[3].wrist_pin_z) > TOLERANCE_M:
            errors.append(f"Pair (1,4) diverged at {deg} deg.")
        if abs(cyls[1].wrist_pin_z - cyls[2].wrist_pin_z) > TOLERANCE_M:
            errors.append(f"Pair (2,3) diverged at {deg} deg.")

        table.append({
            "deg": deg,
            "p1_z": round(cyls[0].wrist_pin_z, 5),
            "p2_z": round(cyls[1].wrist_pin_z, 5),
            "p3_z": round(cyls[2].wrist_pin_z, 5),
            "p4_z": round(cyls[3].wrist_pin_z, 5),
            "rod1_deg": round(math.degrees(cyls[0].rod_angle_y_rad), 2),
        })

    # Verify TDC/BDC bounds & 180-deg reversal & 360-deg return
    if abs(states_by_deg[0][0].wrist_pin_z - TDC_PIN_Z) > TOLERANCE_M:
        errors.append("Cyl 1 not at TDC at 0 deg.")
    if abs(states_by_deg[0][1].wrist_pin_z - BDC_PIN_Z) > TOLERANCE_M:
        errors.append("Cyl 2 not at BDC at 0 deg.")
    if abs(states_by_deg[180][0].wrist_pin_z - BDC_PIN_Z) > TOLERANCE_M:
        errors.append("Cyl 1 not at BDC at 180 deg.")
    if abs(states_by_deg[180][1].wrist_pin_z - TDC_PIN_Z) > TOLERANCE_M:
        errors.append("Cyl 2 not at TDC at 180 deg.")
    for c0, c360 in zip(states_by_deg[0], states_by_deg[360]):
        if abs(c0.wrist_pin_z - c360.wrist_pin_z) > TOLERANCE_M:
            errors.append(f"Cyl {c0.index} did not return to starting position at 360 deg.")

    stroke_m = max(p1_zs) - min(p1_zs)
    expected_stroke_m = 2.0 * CRANK_RADIUS_M
    if abs(stroke_m - expected_stroke_m) > TOLERANCE_M:
        errors.append(f"Stroke mismatch: {stroke_m:.6f} vs {expected_stroke_m:.6f}")

    return {
        "ok": len(errors) == 0,
        "tolerance_m": TOLERANCE_M,
        "max_rod_length_error_m": max_rod_err,
        "measured_stroke_mm": round(stroke_m * 1000.0, 4),
        "expected_stroke_mm": round(expected_stroke_m * 1000.0, 4),
        "samples": table,
        "errors": errors,
    }


if __name__ == "__main__":
    result = run_validation()
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["ok"] else 1)
