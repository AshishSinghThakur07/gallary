"""Controlled 4-light Eevee studio rig driven by `environment_config.LIGHTING_RIG_SPECS`."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]
from mathutils import Vector  # type: ignore[import-not-found]

from config.environment_config import LIGHTING_RIG_SPECS, LightSpec
from modules.environment import link_exclusively


def _create_or_update_light(
    spec: LightSpec,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    obj = bpy.data.objects.get(spec.name)
    if obj is None:
        data = bpy.data.lights.new(name=f"{spec.name}_Data", type=spec.light_type)
        obj = bpy.data.objects.new(name=spec.name, object_data=data)
        link_exclusively(obj, collection)

    data = obj.data
    data.energy = spec.energy
    data.color = spec.color_rgb
    if hasattr(data, "size"):
        data.size = spec.size
    if hasattr(data, "use_shadow"):
        data.use_shadow = spec.use_shadow

    obj.location = spec.location
    direction = Vector(spec.target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj


def setup_studio_lighting(
    light_collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    return {spec.name: _create_or_update_light(spec, light_collection) for spec in LIGHTING_RIG_SPECS}
