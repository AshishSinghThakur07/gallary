"""Reusable named pose definitions referencing EI-22 POSE_LIBRARY_NAMES."""

from __future__ import annotations

from typing import Dict

from config.character_config import POSE_LIBRARY_NAMES

POSE_METADATA: Dict[str, Dict[str, object]] = {
    name: {"available": True, "root_grounded": name not in ("DRIVING", "VEHICLE_STOPPED", "SEATBELT_RELEASED")}
    for name in POSE_LIBRARY_NAMES
}
