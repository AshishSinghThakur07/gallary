"""Unified three-panel deployable solar array composer (EI-13)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.solar_config import PANEL_SPEC, SOLAR_ARRAY_ORIGIN
from modules.energy.deployment_mechanism import build_deployment_mechanism
from modules.energy.panel_structure import build_panel_frame
from modules.energy.photovoltaic_cells import build_photovoltaic_cells


def build_solar_array(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    root = bpy.data.objects.new("SOLAR_ARRAY_ROOT", None)
    root.location = SOLAR_ARRAY_ORIGIN
    collection.objects.link(root)

    mech = build_deployment_mechanism(root, collection)
    center = build_panel_frame("SOLAR_Panel_Center", (0.0, 0.0, 0.0), root, collection)
    build_photovoltaic_cells("SOLAR_Panel_Center", center, collection)

    offset_x = float(PANEL_SPEC["panel_width_x_m"]) * 0.5
    wing_l = build_panel_frame("SOLAR_Panel_Left", (-offset_x, 0.0, 0.0), mech["hinge_L"], collection)
    build_photovoltaic_cells("SOLAR_Panel_Left", wing_l, collection)

    wing_r = build_panel_frame("SOLAR_Panel_Right", (offset_x, 0.0, 0.0), mech["hinge_R"], collection)
    build_photovoltaic_cells("SOLAR_Panel_Right", wing_r, collection)

    return {
        "root": root,
        "center_panel": center,
        "hinge_L": mech["hinge_L"],
        "hinge_R": mech["hinge_R"],
    }
