"""Rear bumper, hatch, quarter panels & roof shell (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from modules.vehicle.front_body import _panel_box
from realism.material_library import build_all_realistic_materials


def build_rear_body(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    paint = mats["MAT_AutomotivePaint"]
    navy = mats["MAT_IndustrialNavy"]
    return {
        "rear_bumper": _panel_box("VEH_RearBumper", "rear_bumper", navy, body_root, collection, 0.010),
        "rear_hatch": _panel_box("VEH_RearHatch", "rear_hatch", paint, body_root, collection, 0.012),
        "quarter_rl": _panel_box("VEH_Quarter_RL", "quarter_rl", paint, body_root, collection, 0.010),
        "quarter_rr": _panel_box("VEH_Quarter_RR", "quarter_rr", paint, body_root, collection, 0.010),
        "roof": _panel_box("VEH_RoofPanel", "roof", paint, body_root, collection, 0.012),
    }
