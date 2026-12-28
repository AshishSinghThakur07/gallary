"""Extended final parking hold confirming vehicle stopped prior to exit (EI-23)."""

from __future__ import annotations

from config.architecture_config import CAMPUS_ANCHORS
from config.character_config import CHARACTER_TIMELINE_WINDOWS


def is_vehicle_stopped_before_exit() -> bool:
    return CHARACTER_TIMELINE_WINDOWS["deceleration_stop"][1] <= CHARACTER_TIMELINE_WINDOWS["seatbelt_and_door_open"][0]


PARKING_TARGET_XYZ = CAMPUS_ANCHORS["VEHICLE_STOP_POSITION"]
