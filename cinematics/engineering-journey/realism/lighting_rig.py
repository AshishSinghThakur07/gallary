"""Refined studio lighting rig with soft penumbras & consistent key shadow direction."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.environment_config import LIGHTING_RIG_SPECS
from modules.lighting import setup_studio_lighting


def apply_refined_lighting(
    light_collection: bpy.types.Collection,
) -> dict[str, bpy.types.Object]:
    """Reuse EI-04 4-light studio rig and enforce soft contact shadow settings."""
    lights = setup_studio_lighting(light_collection)
    for spec in LIGHTING_RIG_SPECS:
        obj = lights.get(spec.name)
        if obj is None or obj.data is None:
            continue
        if hasattr(obj.data, "use_contact_shadow"):
            obj.data.use_contact_shadow = spec.use_shadow
        if hasattr(obj.data, "contact_shadow_distance"):
            obj.data.contact_shadow_distance = 0.25
    return lights
