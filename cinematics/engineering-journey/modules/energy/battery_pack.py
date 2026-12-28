"""Unified EI-14 BATTERY_PACK_ROOT composer."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PICKUP_WORLD
from modules.energy.battery_charging_station import build_battery_charging_station
from modules.energy.battery_enclosure import build_battery_enclosure
from modules.energy.battery_indicators import build_battery_indicators
from modules.energy.battery_modules import build_battery_modules


def build_battery_pack(collection: bpy.types.Collection) -> Dict[str, object]:
    pack_root = bpy.data.objects.new("BATTERY_PACK_ROOT", None)
    pack_root.location = BATTERY_PICKUP_WORLD
    collection.objects.link(pack_root)
    enclosure = build_battery_enclosure(pack_root, collection)
    modules = build_battery_modules(pack_root, collection)
    indicators = build_battery_indicators(pack_root, collection)
    station = build_battery_charging_station(collection)
    return {
        "root": pack_root,
        "enclosure": enclosure,
        "modules": modules,
        "indicators": indicators,
        "station": station,
    }
