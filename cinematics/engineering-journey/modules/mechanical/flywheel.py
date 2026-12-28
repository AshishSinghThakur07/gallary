"""Flywheel rigidly parented to CRANKSHAFT_ROOT so rotation stays 1:1 synchronized."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    FLYWHEEL_RADIUS_M,
    FLYWHEEL_THICKNESS_M,
    FLYWHEEL_Y,
)
from modules.environment import link_exclusively


def build_flywheel(
    crank_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Create balanced metallic flywheel with simplified outer rim collar."""
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=32,
        radius=FLYWHEEL_RADIUS_M,
        depth=FLYWHEEL_THICKNESS_M,
        location=(0.0, FLYWHEEL_Y, 0.0),
    )
    fw = bpy.context.active_object
    fw.name = "FLYWHEEL"
    fw.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    fw.data.materials.append(materials["MAT_MachinedMetal"])
    link_exclusively(fw, collection)
    fw.parent = crank_root

    # Subtle bolt hub collar distinguishing rotation angle on screen (local to fw!)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=12,
        radius=FLYWHEEL_RADIUS_M * 0.34,
        depth=FLYWHEEL_THICKNESS_M + 0.012,
        location=(0.0, -0.006, 0.0),
    )
    hub = bpy.context.active_object
    hub.name = "FLYWHEEL_Hub"
    hub.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    hub.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(hub, collection)
    hub.parent = fw

    return fw
