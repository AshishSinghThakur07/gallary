"""Rotating wheel hub & lug-nut fasteners (EI-11)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import WHEEL_GEOMETRY_SPEC
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_wheel_hub(
    name: str,
    side_sign: int,
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    """Create central hub & 5 radial fasteners rotating with the wheel rim."""
    mats = build_all_realistic_materials()
    machined = mats["MAT_MachinedMetal"]
    dark_steel = mats["MAT_DarkSteel"]

    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.072, depth=0.09, rotation=(0.0, math.pi * 0.5, 0.0))
    hub = bpy.context.active_object
    hub.name = name
    hub.data.materials.append(machined)
    ensure_clean_shading(hub)
    hub.parent = parent
    for col in list(hub.users_collection):
        col.objects.unlink(hub)
    collection.objects.link(hub)

    bolts = int(WHEEL_GEOMETRY_SPEC["fastener_bolts"])
    for bi in range(bolts):
        ang = 2.0 * math.pi * bi / bolts
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=6,
            radius=0.011,
            depth=0.025,
            location=(side_sign * 0.052, 0.046 * math.cos(ang), 0.046 * math.sin(ang)),
            rotation=(0.0, math.pi * 0.5, 0.0),
        )
        bolt = bpy.context.active_object
        bolt.name = f"{name}_Bolt_{bi + 1}"
        bolt.data.materials.append(dark_steel)
        bolt.parent = hub
        for col in list(bolt.users_collection):
            col.objects.unlink(bolt)
        collection.objects.link(bolt)
    return hub
