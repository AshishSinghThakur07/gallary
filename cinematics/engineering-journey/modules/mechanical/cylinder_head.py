"""Separable cylinder head, valve cover & lower oil-pan enclosure."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.engine_config import (
    HEAD_CENTER_Z,
    HEAD_SIZE_XYZ,
    OIL_PAN_CENTER_Z,
    OIL_PAN_SIZE_XYZ,
    VALVE_COVER_CENTER_Z,
    VALVE_COVER_SIZE_XYZ,
)
from modules.environment import link_exclusively


@dataclass
class EnclosureHandles:
    cylinder_head: bpy.types.Object
    valve_cover: bpy.types.Object
    oil_pan: bpy.types.Object


def _part_box(
    name: str,
    size: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.006
    bev.segments = 2
    obj.data.materials.append(mat)
    link_exclusively(obj, collection)
    obj.parent = parent
    return obj


def build_engine_enclosure(
    engine_root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> EnclosureHandles:
    head = _part_box(
        "CYLINDER_HEAD", HEAD_SIZE_XYZ, (0.0, 0.0, HEAD_CENTER_Z), materials["MAT_MachinedMetal"], collection, engine_root
    )
    cover = _part_box(
        "VALVE_COVER", VALVE_COVER_SIZE_XYZ, (0.0, 0.0, VALVE_COVER_CENTER_Z), materials["MAT_DarkSteel"], collection, engine_root
    )
    # Restrained Signature Orange trim stripe atop valve cover
    _part_box(
        "VALVE_COVER_AccentStripe",
        (0.022, VALVE_COVER_SIZE_XYZ[1] * 0.88, 0.008),
        (0.0, 0.0, VALVE_COVER_SIZE_XYZ[2] * 0.5 + 0.004),
        materials["MAT_SignatureOrange"],
        collection,
        cover,
    )
    oil_pan = _part_box(
        "OIL_PAN", OIL_PAN_SIZE_XYZ, (0.0, 0.0, OIL_PAN_CENTER_Z), materials["MAT_IndustrialNavy"], collection, engine_root
    )
    return EnclosureHandles(cylinder_head=head, valve_cover=cover, oil_pan=oil_pan)
