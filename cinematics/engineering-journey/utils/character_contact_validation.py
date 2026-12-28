"""Offline EI-23 character contact, RHD exit & walking stride validator."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from animation.vehicle_parking import is_vehicle_stopped_before_exit
from config.architecture_config import CAMPUS_ANCHORS
from config.character_config import CHARACTER_TIMELINE_WINDOWS, HEIGHT_M, STRIDE_LENGTH_M, WALK_CYCLE_FRAMES
from config.vehicle_config import VEHICLE_WIDTH_M


def validate_character_contacts() -> Dict[str, object]:
    errors: List[str] = []
    if not is_vehicle_stopped_before_exit():
        errors.append("Student exit starts before vehicle reaches full stop.")
    if CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"][0] <= VEHICLE_WIDTH_M * 0.5:
        errors.append("RHD exit position clips vehicle +X body edge.")
    if CHARACTER_TIMELINE_WINDOWS["student_exit"][0] >= CHARACTER_TIMELINE_WINDOWS["campus_walking"][1]:
        errors.append("Invalid exit -> walking window ordering.")

    walk_speed_m_s = STRIDE_LENGTH_M / (WALK_CYCLE_FRAMES / 30.0)
    return {
        "ok": len(errors) == 0,
        "character_height_m": HEIGHT_M,
        "driver_exit_clearance_x_m": round(CAMPUS_ANCHORS["DRIVER_EXIT_POSITION"][0] - VEHICLE_WIDTH_M * 0.5, 3),
        "walk_speed_m_s": round(walk_speed_m_s, 3),
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_character_contacts()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
