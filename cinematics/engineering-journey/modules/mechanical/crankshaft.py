"""Inline-4 180-degree flat-plane crankshaft (1 & 4 paired, 2 & 3 paired)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    CRANK_CENTER_Z,
    CRANK_PHASE_OFFSETS_RAD,
    CRANK_RADIUS_M,
    CYLINDER_Y_OFFSETS,
)
from modules.environment import link_exclusively


def build_crankshaft(
    engine_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Create CRANKSHAFT_ROOT rotating cleanly around local Y axis."""
    crank_root = bpy.data.objects.new("CRANKSHAFT_ROOT", None)
    crank_root.location = (0.0, 0.0, CRANK_CENTER_Z)
    link_exclusively(crank_root, collection)
    crank_root.parent = engine_root

    # Main longitudinal shaft along Y
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.018, depth=0.52)
    shaft = bpy.context.active_object
    shaft.name = "CRANKSHAFT"
    shaft.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    shaft.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(shaft, collection)
    shaft.parent = crank_root

    # Four crankpins, twin crank webs & counterweights matched to exact phase offsets
    for idx, (cy, phase) in enumerate(zip(CYLINDER_Y_OFFSETS, CRANK_PHASE_OFFSETS_RAD), start=1):
        px = math.sin(phase) * CRANK_RADIUS_M
        pz = math.cos(phase) * CRANK_RADIUS_M

        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.013, depth=0.044, location=(px, cy, pz))
        pin = bpy.context.active_object
        pin.name = f"CRANK_Pin_{idx:02d}"
        pin.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        pin.data.materials.append(materials["MAT_MachinedMetal"])
        link_exclusively(pin, collection)
        pin.parent = crank_root

        for w_idx, dy in enumerate((-0.024, 0.024), start=1):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px * 0.35, cy + dy, pz * 0.35))
            web = bpy.context.active_object
            web.name = f"CRANK_Web_{idx:02d}_{w_idx}"
            web.dimensions = (0.046, 0.012, CRANK_RADIUS_M * 1.65)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            web.data.materials.append(materials["MAT_DarkSteel"])
            link_exclusively(web, collection)
            web.parent = crank_root

    return crank_root, shaft
