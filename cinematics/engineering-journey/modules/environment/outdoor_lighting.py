"""Coherent outdoor sunlight complementing EI-04 studio lighting (EI-18 / VR-25)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]


def setup_outdoor_sunlight(collection: bpy.types.Collection) -> bpy.types.Object:
    data = bpy.data.lights.new(name="LGT_Outdoor_Sun", type="SUN")
    data.energy = 3.2
    data.color = (1.0, 0.95, 0.86)
    data.angle = math.radians(1.6)
    obj = bpy.data.objects.new("LGT_Outdoor_Sun", data)
    obj.rotation_euler = (math.radians(48.0), math.radians(16.0), math.radians(34.0))
    collection.objects.link(obj)
    return obj
