"""Offline EI-20 continuity validator verifying single car, RHD exit & crossing gate."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from animation.bridge_crossing import verify_crossing_gate
from config.bridge_config import BRIDGE_COMPLETE_FRAME, BRIDGE_SPAN_Y_RANGE, VEHICLE_ENTRY_ALLOWED_FRAME
from config.vehicle_body_config import BODY_TIMELINE_WINDOWS, DOOR_RIG_SPEC, DRIVER_SIDE
from utils.vehicle_path_utils import evaluate_vehicle_y_m


def validate_vehicle_continuity() -> Dict[str, object]:
    errors: List[str] = []
    if not verify_crossing_gate():
        errors.append("Vehicle crosses BRIDGE_ENTRY before bridge finishes at frame 330.")
    if BRIDGE_COMPLETE_FRAME >= VEHICLE_ENTRY_ALLOWED_FRAME:
        errors.append("BRIDGE_COMPLETE_FRAME must precede VEHICLE_ENTRY_ALLOWED_FRAME.")
    if BODY_TIMELINE_WINDOWS["body_panels_align"][0] < 236:
        errors.append("Body panels must not close battery bay before EI-15 release (frame 236).")
    if DRIVER_SIDE != "RIGHT_HAND_DRIVE" or not DOOR_RIG_SPEC["use_rigid_rotation_only"]:
        errors.append("Indian RHD driver door must rotate rigidly on +X side.")

    return {
        "ok": len(errors) == 0,
        "driver_side": DRIVER_SIDE,
        "bridge_complete_frame": BRIDGE_COMPLETE_FRAME,
        "vehicle_y_at_bridge_complete": round(evaluate_vehicle_y_m(BRIDGE_COMPLETE_FRAME), 3),
        "vehicle_y_at_entry_338": round(evaluate_vehicle_y_m(VEHICLE_ENTRY_ALLOWED_FRAME), 3),
        "bridge_span_y": list(BRIDGE_SPAN_Y_RANGE),
        "vehicle_y_at_stop_396": round(evaluate_vehicle_y_m(396), 3),
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_vehicle_continuity()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
