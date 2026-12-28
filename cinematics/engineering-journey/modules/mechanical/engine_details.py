"""Secondary recognizable engine details (intake plenum & front crank pulley)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.engine_config import CRANK_CENTER_Z, HEAD_CENTER_Z
from modules.environment import link_exclusively


def build_engine_details(
    block_root: bpy.types.Object,
    crank_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> None:
    """Add simplified intake housing (-X side) and front crankshaft accessory pulley."""
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.145, 0.0, HEAD_CENTER_Z - 0.04))
    intake = bpy.context.active_object
    intake.name = "ENGINE_Intake_Plenum"
    intake.dimensions = (0.078, 0.36, 0.068)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = intake.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.008
    bev.segments = 2
    intake.data.materials.append(materials["MAT_IndustrialNavy"])
    link_exclusively(intake, collection)
    intake.parent = block_root

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.056, depth=0.022, location=(0.0, 0.258, 0.0))
    pulley = bpy.context.active_object
    pulley.name = "ENGINE_Front_Pulley"
    pulley.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    pulley.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(pulley, collection)
    pulley.parent = crank_root
    _ = CRANK_CENTER_Z
