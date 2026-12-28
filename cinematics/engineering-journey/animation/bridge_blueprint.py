"""Restrained Signature Orange architectural blueprint outline (EI-19, frames 280-294)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.bridge_config import BRIDGE_DECK_WIDTH_X_M, BRIDGE_SPAN_Y_RANGE, BRIDGE_TIMELINE_WINDOWS
from realism.material_library import build_all_realistic_materials


def build_and_animate_bridge_blueprint(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    y0, y1 = BRIDGE_SPAN_Y_RANGE
    hw = BRIDGE_DECK_WIDTH_X_M * 0.5
    pts = [(-hw, y0, 0.42), (hw, y0, 0.42), (hw, y1, 0.42), (-hw, y1, 0.42), (-hw, y0, 0.42)]
    curve = bpy.data.curves.new(name="BRG_Blueprint_Outline", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = 0.03
    spline = curve.splines.new("POLY")
    spline.points.add(len(pts) - 1)
    for i, (px, py, pz) in enumerate(pts):
        spline.points[i].co = (px, py, pz, 1.0)
    obj = bpy.data.objects.new("BRG_Blueprint_Guide", curve)
    obj.data.materials.append(build_all_realistic_materials()["MAT_StatusIndicator"])
    obj.parent = bridge_root
    collection.objects.link(obj)

    f0, f1 = BRIDGE_TIMELINE_WINDOWS["blueprint_intro"]
    f_hide = BRIDGE_TIMELINE_WINDOWS["road_and_barriers"][1]
    curve.bevel_factor_end = 0.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f0)
    curve.bevel_factor_end = 1.0
    curve.keyframe_insert(data_path="bevel_factor_end", frame=f1)
    obj.hide_render = False
    obj.keyframe_insert(data_path="hide_render", frame=f_hide - 1)
    obj.hide_render = True
    obj.keyframe_insert(data_path="hide_render", frame=f_hide)
    return obj
