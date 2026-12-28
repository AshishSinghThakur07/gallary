"""Signature Orange beveled industrial arm segments (upper arm, forearm, flange)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from modules.environment import link_exclusively


def build_arm_segment(
    name: str,
    length_z: float,
    width_x: float,
    depth_y: float,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Create arm housing extending upward along local +Z from its driving joint pivot."""
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, length_z * 0.5))
    seg = bpy.context.active_object
    seg.name = name
    seg.dimensions = (width_x, depth_y, length_z)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for vert in seg.data.vertices:
        vert.co.z += length_z * 0.5
    seg.location = (0.0, 0.0, 0.0)

    bev = seg.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.022
    bev.segments = 2
    seg.data.materials.append(materials["MAT_SignatureOrange"])
    link_exclusively(seg, collection)
    seg.parent = parent

    # Recessed brushed-metal side stiffener rib
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, length_z * 0.5))
    rib = bpy.context.active_object
    rib.name = f"{name}_Rib"
    rib.dimensions = (width_x * 0.52, depth_y + 0.018, length_z * 0.68)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    rib.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(rib, collection)
    rib.parent = seg

    return seg


def build_tool_flange(
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
    offset_z: float = 0.16,
) -> bpy.types.Object:
    """Create ISO-style brushed aluminum end-effector mounting flange."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.11, depth=0.055)
    flange = bpy.context.active_object
    flange.name = "TOOL_FLANGE"
    flange.location = (0.0, 0.0, offset_z)
    flange.data.materials.append(materials["MAT_BrushedAluminum"])
    link_exclusively(flange, collection)
    flange.parent = parent
    return flange
