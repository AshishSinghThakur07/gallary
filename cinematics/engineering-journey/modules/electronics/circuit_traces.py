"""Procedural 45/90-degree copper conductive traces using lightweight beveled curves."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.electronics_config import PCB_TOP_Z, TRACE_ROUTES
from modules.environment import link_exclusively


def create_trace_curve(
    name: str,
    points_xy: tuple[tuple[float, float], ...],
    z_height: float,
    bevel_depth: float,
    material: bpy.types.Material,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    """Create a flat, low-resolution polyline curve suitable for progressive signal reveal."""
    curve_data = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = 2
    curve_data.bevel_depth = bevel_depth
    curve_data.bevel_resolution = 1
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new(type="POLY")
    spline.points.add(len(points_xy) - 1)
    for idx, (px, py) in enumerate(points_xy):
        spline.points[idx].co = (px, py, z_height, 1.0)

    obj = bpy.data.objects.new(name=name, object_data=curve_data)
    obj.data.materials.clear()
    obj.data.materials.append(material)
    link_exclusively(obj, collection)
    obj.parent = parent
    return obj


def build_copper_traces(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> Dict[str, bpy.types.Object]:
    """Generate static metallic copper traces resting flush atop the PCB substrate."""
    created: Dict[str, bpy.types.Object] = {}
    for route in TRACE_ROUTES:
        obj = create_trace_curve(
            name=route.id,
            points_xy=route.points_xy,
            z_height=PCB_TOP_Z + 0.0005,
            bevel_depth=route.width_m * 0.5,
            material=materials["MAT_CopperConductor"],
            collection=collection,
            parent=root,
        )
        created[route.id] = obj
    return created
