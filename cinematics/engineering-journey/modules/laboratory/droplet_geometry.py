"""Droplet geometry delegate reusing VR-28 `droplet.py` (EI-25)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from modules.laboratory.droplet import create_droplet_mesh
from modules.laboratory.liquid_materials import get_laboratory_optical_materials


def build_experiment_droplet(collection: bpy.types.Collection) -> bpy.types.Object:
    return create_droplet_mesh("LAB_Droplet_Orange", collection, get_laboratory_optical_materials()["liquid"])
