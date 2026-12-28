"""Procedural PCB substrate, mounting standoffs & edge trim anchored to PCB_CENTER."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.electronics_config import (
    MOUNTING_HOLE_OFFSETS,
    PCB_DEPTH_Y,
    PCB_STANDOFF_HEIGHT,
    PCB_THICKNESS_Z,
    PCB_TOP_Z,
    PCB_WIDTH_X,
)
from modules.environment import link_exclusively


def build_pcb_board(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> bpy.types.Object:
    """Create bevelled PCB substrate with 4 corner brass/aluminum standoffs & datum border."""
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.0))
    board = bpy.context.active_object
    board.name = "ELEC_PCB_Board"
    board.dimensions = (PCB_WIDTH_X, PCB_DEPTH_Y, PCB_THICKNESS_Z)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bevel = board.modifiers.new(name="Bevel", type="BEVEL")
    bevel.width = 0.0012
    bevel.segments = 2

    board.data.materials.clear()
    board.data.materials.append(materials["MAT_CircuitBoard"])
    link_exclusively(board, collection)
    board.parent = root

    # Shared standoff cylinder mesh (4 corners -> single reusable data-block)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.0045, depth=PCB_STANDOFF_HEIGHT)
    proto_standoff = bpy.context.active_object
    standoff_mesh = proto_standoff.data
    standoff_mesh.materials.clear()
    standoff_mesh.materials.append(materials["MAT_BrushedAluminum"])
    bpy.data.objects.remove(proto_standoff, do_unlink=True)

    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.0052, depth=0.0014)
    proto_ring = bpy.context.active_object
    ring_mesh = proto_ring.data
    ring_mesh.materials.clear()
    ring_mesh.materials.append(materials["MAT_CopperConductor"])
    bpy.data.objects.remove(proto_ring, do_unlink=True)

    for idx, (hx, hy) in enumerate(MOUNTING_HOLE_OFFSETS, start=1):
        standoff = bpy.data.objects.new(f"ELEC_Standoff_{idx:02d}", standoff_mesh)
        standoff.location = (hx, hy, -PCB_THICKNESS_Z * 0.5 - PCB_STANDOFF_HEIGHT * 0.5)
        link_exclusively(standoff, collection)
        standoff.parent = board

        ring = bpy.data.objects.new(f"ELEC_MountPad_{idx:02d}", ring_mesh)
        ring.location = (hx, hy, PCB_TOP_Z + 0.0007)
        link_exclusively(ring, collection)
        ring.parent = board

    return board
