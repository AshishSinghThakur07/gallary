"""Symmetric parallel-jaw mechanical gripper with rubber contact pads."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from modules.environment import link_exclusively


@dataclass
class GripperHandles:
    root: bpy.types.Object
    left_finger: bpy.types.Object
    right_finger: bpy.types.Object


def build_gripper(
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
) -> GripperHandles:
    """Build parallel-jaw gripper sliding symmetrically along local ±X."""
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.06))
    root = bpy.context.active_object
    root.name = "GRIPPER_ROOT"
    root.dimensions = (0.28, 0.14, 0.08)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    root.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(root, collection)
    root.parent = parent

    fingers: list[bpy.types.Object] = []
    for name, sign in (("LEFT_FINGER", -1.0), ("RIGHT_FINGER", 1.0)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sign * 0.09, 0.0, 0.12))
        jaw = bpy.context.active_object
        jaw.name = name
        jaw.dimensions = (0.036, 0.075, 0.16)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        jaw.data.materials.append(materials["MAT_BrushedAluminum"])
        link_exclusively(jaw, collection)
        jaw.parent = root

        # Inner high-friction rubber contact pad facing payload centerline
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-sign * 0.020, 0.0, 0.035))
        pad = bpy.context.active_object
        pad.name = f"{name}_Pad"
        pad.dimensions = (0.010, 0.068, 0.090)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        pad.data.materials.append(materials["MAT_BlackRubber"])
        link_exclusively(pad, collection)
        pad.parent = jaw
        fingers.append(jaw)

    return GripperHandles(root=root, left_finger=fingers[0], right_finger=fingers[1])
