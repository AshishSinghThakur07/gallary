"""Offline EI-19/EI-20 bridge deck width, tower clearance & cable thickness validator."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.bridge_config import BRIDGE_DECK_WIDTH_X_M, BRIDGE_SPAN_Y_RANGE, CABLE_THICKNESS_RADIUS_M, TOWER_LEG_OFFSET_X_M
from config.landscape_config import ROAD_WIDTH_M
from config.vehicle_config import VEHICLE_HEIGHT_M, VEHICLE_WIDTH_M


def validate_bridge_clearance() -> Dict[str, object]:
    errors: List[str] = []
    if BRIDGE_DECK_WIDTH_X_M != ROAD_WIDTH_M:
        errors.append("Bridge deck width does not match approach roadway width.")
    if VEHICLE_WIDTH_M >= BRIDGE_DECK_WIDTH_X_M - 1.0:
        errors.append("Insufficient lateral margin between vehicle and bridge parapets.")
    if TOWER_LEG_OFFSET_X_M <= BRIDGE_DECK_WIDTH_X_M * 0.5:
        errors.append("Bridge tower legs intrude into roadway deck.")
    if CABLE_THICKNESS_RADIUS_M < 0.02:
        errors.append("Stay cables too thin — risk of subpixel temporal aliasing.")
    if VEHICLE_HEIGHT_M >= 5.5:
        errors.append("Vehicle exceeds bridge crossbeam overhead clearance.")

    return {
        "ok": len(errors) == 0,
        "bridge_span_y": list(BRIDGE_SPAN_Y_RANGE),
        "lateral_margin_m": round((BRIDGE_DECK_WIDTH_X_M - VEHICLE_WIDTH_M) * 0.5, 3),
        "tower_leg_clearance_x_m": round(TOWER_LEG_OFFSET_X_M - BRIDGE_DECK_WIDTH_X_M * 0.5, 3),
        "cable_radius_m": CABLE_THICKNESS_RADIUS_M,
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_bridge_clearance()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
