"""Wheel rolling rotation rig reference helper (EI-17)."""

from __future__ import annotations

from typing import Dict, List

import bpy  # type: ignore[import-not-found]


def get_wheel_spin_controls(vehicle_nodes: Dict[str, bpy.types.Object]) -> List[bpy.types.Object]:
    return [vehicle_nodes[k] for k in ("WHEEL_FL", "WHEEL_FR", "WHEEL_RL", "WHEEL_RR") if k in vehicle_nodes]
