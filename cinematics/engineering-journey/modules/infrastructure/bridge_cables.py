"""Readable diagonal steel stay cables resisting subpixel aliasing (EI-19 / VR-30)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import CABLES_PER_TOWER_SIDE, CABLE_THICKNESS_RADIUS_M, TOWER_HEIGHT_Z_M, TOWER_LEG_OFFSET_X_M, TOWER_Y_POSITIONS
from realism.material_library import build_all_realistic_materials
from utils.vehicle_path_utils import evaluate_ground_z_m


def build_bridge_cables(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    steel = build_all_realistic_materials()["MAT_BrushedAluminum"]
    cables: List[bpy.types.Object] = []
    for ti, ty in enumerate(TOWER_Y_POSITIONS):
        for side, sx in (("L", -TOWER_LEG_OFFSET_X_M), ("R", TOWER_LEG_OFFSET_X_M)):
            for dir_sign in (-1.0, 1.0):
                for ci in range(CABLES_PER_TOWER_SIDE):
                    top_z = TOWER_HEIGHT_Z_M - 0.65 - ci * 0.52
                    deck_y = ty + dir_sign * (1.8 + ci * 1.15)
                    deck_z = evaluate_ground_z_m(deck_y)
                    curve = bpy.data.curves.new(name=f"BRG_Cable_{ti}_{side}_{ci}", type="CURVE")
                    curve.dimensions = "3D"
                    curve.bevel_depth = CABLE_THICKNESS_RADIUS_M
                    curve.bevel_resolution = 4
                    spline = curve.splines.new("POLY")
                    spline.points.add(1)
                    spline.points[0].co = (sx, ty, top_z, 1.0)
                    spline.points[1].co = (sx * 0.88, deck_y, deck_z, 1.0)
                    obj = bpy.data.objects.new(f"BRG_StayCable_{ti}_{side}_{int(dir_sign)}_{ci}", curve)
                    obj.data.materials.append(steel)
                    obj.parent = bridge_root
                    collection.objects.link(obj)
                    cables.append(obj)
    return cables
