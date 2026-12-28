"""Transform-preserving EI-15 battery transfer (charging dock -> robot -> vehicle)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.object_transfer import setup_object_transfer
from config.battery_config import BATTERY_INSTALL_WORLD, BATTERY_PICKUP_WORLD
from config.battery_transfer_config import BATTERY_TRANSFER_CONTRACT


def animate_battery_transfer(
    battery_root: bpy.types.Object,
    robot_tool_c: bpy.types.Object,
) -> bpy.types.Constraint:
    return setup_object_transfer(
        payload_obj=battery_root,
        parent_target=robot_tool_c,
        source_loc=BATTERY_PICKUP_WORLD,
        dest_loc=BATTERY_INSTALL_WORLD,
        grip_frame=int(BATTERY_TRANSFER_CONTRACT["grip_frame"]),
        release_frame=int(BATTERY_TRANSFER_CONTRACT["release_frame"]),
        constraint_name="EI15_BatteryTransferAttach",
    )
