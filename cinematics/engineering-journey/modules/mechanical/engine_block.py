"""Sectioned-ready engine block with 4 aligned cylinder liners & removable cutaway wall."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    BLOCK_CENTER_Z,
    BLOCK_DECK_Z,
    BLOCK_SIZE_XYZ,
    BORE_RADIUS_M,
    CYLINDER_Y_OFFSETS,
)
from modules.environment import link_exclusively


@dataclass
class EngineBlockHandles:
    block_root: bpy.types.Object
    front_wall: bpy.types.Object
    liners: list[bpy.types.Object]


def build_engine_block(
    engine_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> EngineBlockHandles:
    """Create solid rear/end walls, 4 cylinder liners & a separable cutaway front panel."""
    bx, by, bz = BLOCK_SIZE_XYZ
    block_root = bpy.data.objects.new("ENGINE_BLOCK", None)
    block_root.location = (0.0, 0.0, BLOCK_CENTER_Z)
    link_exclusively(block_root, collection)
    block_root.parent = engine_root

    def _box(name: str, loc: tuple[float, float, float], dims: tuple[float, float, float], mat) -> bpy.types.Object:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        obj = bpy.context.active_object
        obj.name = name
        obj.dimensions = dims
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bev = obj.modifiers.new(name="Bevel", type="BEVEL")
        bev.width = 0.004
        bev.segments = 2
        obj.data.materials.append(mat)
        link_exclusively(obj, collection)
        obj.parent = block_root
        return obj

    # Rear wall (-X) remains solid so cutaway clearly reveals pistons from +X camera side
    _box("ENGINE_BLOCK_RearWall", (-bx * 0.42, 0.0, 0.0), (0.032, by, bz), materials["MAT_DarkSteel"])
    _box("ENGINE_BLOCK_EndWall_F", (0.0, by * 0.47, 0.0), (bx, 0.028, bz), materials["MAT_DarkSteel"])
    _box("ENGINE_BLOCK_EndWall_R", (0.0, -by * 0.47, 0.0), (bx, 0.028, bz), materials["MAT_DarkSteel"])
    _box(
        "ENGINE_BLOCK_DeckFrame",
        (0.0, 0.0, BLOCK_DECK_Z - BLOCK_CENTER_Z - 0.012),
        (bx, by, 0.024),
        materials["MAT_MachinedMetal"],
    )

    # Separable front cutaway wall (+X side facing mechanical shot camera)
    front_wall = _box(
        "ENGINE_BLOCK_FrontWall",
        (bx * 0.42, 0.0, 0.0),
        (0.028, by - 0.056, bz - 0.024),
        materials["MAT_DarkSteel"],
    )

    # 4 shared hollow-feel thin cylinder liner collars (semi-open section keeps bores crisp)
    liners: list[bpy.types.Object] = []
    liner_height = bz - 0.048
    for idx, cy in enumerate(CYLINDER_Y_OFFSETS, start=1):
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=28,
            radius=BORE_RADIUS_M + 0.004,
            depth=liner_height,
            end_fill_type="NOTHING",
            location=(0.0, cy, 0.012),
        )
        liner = bpy.context.active_object
        liner.name = f"ENGINE_BoreLiner_{idx:02d}"
        solid = liner.modifiers.new(name="Solidify", type="SOLIDIFY")
        solid.thickness = 0.004
        liner.data.materials.append(materials["MAT_MachinedMetal"])
        link_exclusively(liner, collection)
        liner.parent = block_root
        liners.append(liner)

    return EngineBlockHandles(block_root=block_root, front_wall=front_wall, liners=liners)
