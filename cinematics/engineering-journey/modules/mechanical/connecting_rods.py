"""Four reusable connecting rods pivoted strictly at their big-end crankpin center."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    CONNECTING_ROD_LEN_M,
    CRANK_CENTER_Z,
    CRANK_PHASE_OFFSETS_RAD,
    CRANK_RADIUS_M,
    CYLINDER_Y_OFFSETS,
)
from modules.environment import link_exclusively


def build_connecting_rods(
    engine_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> list[bpy.types.Object]:
    """Create ROD_01_ROOT..04_ROOT whose local origin matches big-end crankpin center."""
    # Single reusable beam mesh spanning local Z = 0 -> CONNECTING_ROD_LEN_M
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, CONNECTING_ROD_LEN_M * 0.5))
    tmp = bpy.context.active_object
    tmp.dimensions = (0.016, 0.018, CONNECTING_ROD_LEN_M)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for vert in tmp.data.vertices:
        vert.co.z += CONNECTING_ROD_LEN_M * 0.5
    beam_mesh = tmp.data
    beam_mesh.name = "MESH_ENG_RodBeam"
    beam_mesh.materials.clear()
    beam_mesh.materials.append(materials["MAT_MachinedMetal"])
    bpy.data.objects.remove(tmp, do_unlink=True)

    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.020, depth=0.022)
    tmp_big = bpy.context.active_object
    big_mesh = tmp_big.data
    big_mesh.name = "MESH_ENG_RodBigEnd"
    big_mesh.materials.clear()
    big_mesh.materials.append(materials["MAT_BrushedAluminum"])
    bpy.data.objects.remove(tmp_big, do_unlink=True)

    roots: list[bpy.types.Object] = []
    for idx, (cy, phase) in enumerate(zip(CYLINDER_Y_OFFSETS, CRANK_PHASE_OFFSETS_RAD), start=1):
        px = CRANK_RADIUS_M * math.sin(phase)
        pz = CRANK_CENTER_Z + CRANK_RADIUS_M * math.cos(phase)
        # Lean angle around Y axis aligning beam toward wrist pin at X = 0
        rod_angle_y = -math.asin((px) / CONNECTING_ROD_LEN_M)

        rod_root = bpy.data.objects.new(f"ROD_{idx:02d}_ROOT", None)
        rod_root.location = (px, cy, pz)
        rod_root.rotation_euler = (0.0, rod_angle_y, 0.0)
        link_exclusively(rod_root, collection)
        rod_root.parent = engine_root

        beam = bpy.data.objects.new(f"ROD_{idx:02d}_Beam", beam_mesh)
        link_exclusively(beam, collection)
        beam.parent = rod_root

        big_end = bpy.data.objects.new(f"ROD_{idx:02d}_BigEnd", big_mesh)
        big_end.rotation_euler = (math.pi * 0.5, 0.0, 0.0)
        link_exclusively(big_end, collection)
        big_end.parent = rod_root

        roots.append(rod_root)
    return roots
