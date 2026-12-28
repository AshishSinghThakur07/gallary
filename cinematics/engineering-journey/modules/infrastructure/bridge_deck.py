"""Modular curved-camber bridge deck segments matching `evaluate_ground_z_m` (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import BRIDGE_DECK_SEGMENTS, BRIDGE_DECK_THICKNESS_Z_M, BRIDGE_DECK_WIDTH_X_M, BRIDGE_SPAN_Y_RANGE
from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials
from utils.vehicle_path_utils import evaluate_ground_z_m


def build_bridge_deck(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    asphalt = build_all_realistic_materials()["MAT_RoadAsphalt"]
    y0, y1 = BRIDGE_SPAN_Y_RANGE
    seg_len = (y1 - y0) / BRIDGE_DECK_SEGMENTS
    segments: List[bpy.types.Object] = []
    for i in range(BRIDGE_DECK_SEGMENTS):
        cy = y0 + (i + 0.5) * seg_len
        top_z = evaluate_ground_z_m(cy)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, cy, top_z - BRIDGE_DECK_THICKNESS_Z_M * 0.5))
        seg = bpy.context.active_object
        seg.name = f"BRG_DeckSegment_{i + 1}"
        seg.scale = (BRIDGE_DECK_WIDTH_X_M, seg_len + 0.02, BRIDGE_DECK_THICKNESS_Z_M)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        seg.data.materials.append(asphalt)
        apply_micro_bevel(seg, width_m=0.01, segments=2)
        seg.parent = bridge_root
        for c in list(seg.users_collection):
            c.objects.unlink(seg)
        collection.objects.link(seg)
        segments.append(seg)
    return segments
