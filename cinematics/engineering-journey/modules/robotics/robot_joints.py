"""Reusable dark-steel servo joint drums & brushed metallic end caps."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from modules.environment import link_exclusively


def build_servo_joint(
    name: str,
    radius: float,
    width: float,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Create a horizontal-axis joint drum centered cleanly on its parent pivot."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=radius, depth=width)
    drum = bpy.context.active_object
    drum.name = name
    drum.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    drum.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(drum, collection)
    drum.parent = parent

    # Twin brushed metallic cap flanges
    for side, sy in (("L", width * 0.5 + 0.014), ("R", -width * 0.5 - 0.014)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius * 0.68, depth=0.028)
        cap = bpy.context.active_object
        cap.name = f"{name}_Cap_{side}"
        cap.location = (0.0, sy, 0.0)
        cap.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        cap.data.materials.append(materials["MAT_BrushedAluminum"])
        link_exclusively(cap, collection)
        cap.parent = drum

    return drum
