"""Unified EI-12 hybrid drivetrain composer reusing existing EI-08 ENGINE_ROOT."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from modules.vehicle.electric_motor import build_electric_motor
from modules.vehicle.electrical_connections import build_electrical_connections
from modules.vehicle.engine_bay import build_engine_bay
from modules.vehicle.engine_mounts import build_engine_mounts


def build_hybrid_drivetrain(
    vehicle_nodes: Dict[str, bpy.types.Object],
    collection: bpy.types.Collection,
) -> Dict[str, object]:
    """Attach bay cradle, mounts, electric motor, PCU & HV harness to VEHICLE_ROOT."""
    bay = build_engine_bay(vehicle_nodes["ENGINE_BAY"], collection)
    mounts = build_engine_mounts(vehicle_nodes["ENGINE_BAY"], collection)
    motor = build_electric_motor(vehicle_nodes["MOTOR_ANCHOR"], collection)
    elec = build_electrical_connections(vehicle_nodes["VEHICLE_ROOT"], collection)
    return {"bay": bay, "mounts": mounts, "motor": motor, "electrical": elec}
