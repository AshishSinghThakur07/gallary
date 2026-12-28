"""Unified EI-11 rolling hybrid chassis builder composing structure, suspension & wheels."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import WHEEL_MOUNTS
from modules.vehicle.axle_system import build_axle_system
from modules.vehicle.brake_system import build_brake_assembly
from modules.vehicle.chassis_structure import build_chassis_structure
from modules.vehicle.suspension import build_suspension_system
from modules.vehicle.tire_geometry import build_tire_mesh_data
from modules.vehicle.vehicle_root import create_vehicle_root
from modules.vehicle.wheel_hub import build_wheel_hub
from modules.vehicle.wheel_rim import build_wheel_rim


def build_rolling_chassis(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    """Build complete EI-11 rolling chassis without exterior body shell or installed powertrain."""
    nodes = create_vehicle_root(collection)
    chassis_root = nodes["CHASSIS_ROOT"]
    build_chassis_structure(chassis_root, collection)
    build_axle_system(chassis_root, collection)
    build_suspension_system(nodes["FRONT_SUSPENSION"], nodes["REAR_SUSPENSION"], collection)

    shared_tire_mesh = build_tire_mesh_data()
    for mount in WHEEL_MOUNTS:
        suffix = mount.name.replace("WHEEL_", "")
        spin_empty = bpy.data.objects.new(mount.name, None)
        spin_empty.empty_display_type = "CIRCLE"
        spin_empty.empty_display_size = 0.25
        spin_empty.location = mount.local_pos
        spin_empty.parent = nodes["VEHICLE_ROOT"]
        collection.objects.link(spin_empty)
        nodes[mount.name] = spin_empty

        tire_obj = bpy.data.objects.new(f"VEH_Tire_{suffix}", shared_tire_mesh)
        tire_obj.parent = spin_empty
        collection.objects.link(tire_obj)

        build_wheel_rim(f"VEH_Rim_{suffix}", mount.side_sign, spin_empty, collection)
        build_wheel_hub(f"VEH_Hub_{suffix}", mount.side_sign, spin_empty, collection)
        knuckle_parent = nodes["FRONT_SUSPENSION"] if mount.is_front else nodes["REAR_SUSPENSION"]
        build_brake_assembly(
            suffix,
            mount.side_sign,
            spin_empty,
            knuckle_parent,
            (mount.local_pos[0], 0.0, 0.0),
            collection,
        )
    return nodes
