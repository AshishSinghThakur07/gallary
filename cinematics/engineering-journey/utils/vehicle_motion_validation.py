"""Offline numerical validator for EI-17 driving, wheel rolling & stopping."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.vehicle_config import TIRE_RADIUS_M
from utils.vehicle_path_utils import (
    evaluate_cumulative_distance_m,
    evaluate_vehicle_y_m,
    evaluate_velocity_m_s,
    evaluate_wheel_angle_rad,
    sample_motion_profile,
)


def validate_vehicle_motion() -> Dict[str, object]:
    y_start = evaluate_vehicle_y_m(275)
    y_dep = evaluate_vehicle_y_m(285)
    y_entry = evaluate_vehicle_y_m(338)
    y_stop = evaluate_vehicle_y_m(396)
    s_stop = evaluate_cumulative_distance_m(396)
    theta_stop = evaluate_wheel_angle_rad(s_stop, TIRE_RADIUS_M)
    v_start = evaluate_velocity_m_s(276)
    v_stop = evaluate_velocity_m_s(397)

    ok = (
        abs(y_start) < 1e-6
        and abs(y_dep) < 1e-6
        and abs(y_entry - 20.0) < 0.05
        and abs(y_stop - 50.8) < 0.05
        and abs(v_start) < 1e-4
        and abs(v_stop) < 1e-4
        and abs(theta_stop * TIRE_RADIUS_M - s_stop) < 1e-6
    )
    return {
        "ok": ok,
        "y_start_m": y_start,
        "y_bridge_entry_338_m": round(y_entry, 3),
        "y_stop_396_m": round(y_stop, 3),
        "distance_s_m": round(s_stop, 3),
        "wheel_rotations": round(theta_stop / (2.0 * 3.141592653589793), 2),
        "samples": sample_motion_profile(),
    }


if __name__ == "__main__":
    res = validate_vehicle_motion()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
