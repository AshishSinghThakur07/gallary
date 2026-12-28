"""Four reusable machined-aluminum pistons with ring bands & wrist-pin references."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    CRANK_PHASE_OFFSETS_RAD,
    CRANK_RADIUS_M,
    CONNECTING_ROD_LEN_M,
    CRANK_CENTER_Z,
    CYLINDER_Y_OFFSETS,
    PISTON_HEIGHT_M,
    PISTON_RADIUS_M,
)
from modules.environment import link_exclusively


def build_pistons(
    engine_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Create PISTON_01_ROOT..04_ROOT pivoted directly on each wrist-pin axis."""
    # Build one reusable piston body mesh (origin = wrist-pin height)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=PISTON_RADIUS_M, depth=PISTON_HEIGHT_M)
    proto = bpy.context.active_object
    piston_mesh = proto.data
    piston_mesh.name = "MESH_ENG_Piston"
    piston_mesh.materials.clear()
    piston_mesh.materials.append(materials["MAT_BrushedAluminum"])
    bpy.data.objects.remove(proto, do_unlink=True)

    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.0085, depth=PISTON_RADIUS_M * 1.92)
    proto_pin = bpy.context.active_object
    pin_mesh = proto_pin.data
    pin_mesh.name = "MESH_ENG_WristPin"
    pin_mesh.materials.clear()
    pin_mesh.materials.append(materials["MAT_DarkSteel"])
    bpy.data.objects.remove(proto_pin, do_unlink=True)

    roots: list[bpy.types.Object] = []
    for idx, (cy, phase) in enumerate(zip(CYLINDER_Y_OFFSETS, CRANK_PHASE_OFFSETS_RAD), start=1):
        # Initial exact crank-slider Z height at crank angle = 0
        sin_p = math.sin(phase)
        cos_p = math.cos(phase)
        pin_z = CRANK_CENTER_Z + CRANK_RADIUS_M * cos_p + math.sqrt(
            CONNECTING_ROD_LEN_M ** 2 - (CRANK_RADIUS_M * sin_p) ** 2
        )

        p_root = bpy.data.objects.new(f"PISTON_{idx:02d}_ROOT", None)
        p_root.location = (0.0, cy, pin_z)
        link_exclusively(p_root, collection)
        p_root.parent = engine_root

        body = bpy.data.objects.new(f"PISTON_{idx:02d}_Body", piston_mesh)
        body.location = (0.0, 0.0, 0.001)
        link_exclusively(body, collection)
        body.parent = p_root

        pin = bpy.data.objects.new(f"PISTON_{idx:02d}_WristPin", pin_mesh)
        pin.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
        link_exclusively(pin, collection)
        pin.parent = p_root

        roots.append(p_root)
    return roots
