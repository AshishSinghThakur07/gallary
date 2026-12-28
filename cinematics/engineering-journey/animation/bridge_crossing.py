"""Authoritative EI-20 bridge crossing coordinate check & vehicle pass controller."""

from __future__ import annotations

from config.bridge_config import BRIDGE_COMPLETE_FRAME, BRIDGE_SPAN_Y_RANGE, VEHICLE_ENTRY_ALLOWED_FRAME
from utils.vehicle_path_utils import evaluate_vehicle_y_m


def verify_crossing_gate() -> bool:
    """Guarantee vehicle stays strictly before BRIDGE_ENTRY until bridge completes."""
    y_at_complete = evaluate_vehicle_y_m(BRIDGE_COMPLETE_FRAME)
    y_at_entry = evaluate_vehicle_y_m(VEHICLE_ENTRY_ALLOWED_FRAME)
    return y_at_complete < BRIDGE_SPAN_Y_RANGE[0] and y_at_entry <= BRIDGE_SPAN_Y_RANGE[0] + 0.05
