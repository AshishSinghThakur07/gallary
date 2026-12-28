"""Lightweight industrial dress-pack cable routing attached to arm links."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from modules.environment import link_exclusively


def _create_dress_cable(
    name: str,
    points: tuple[tuple[float, float, float], ...],
    radius: float,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    material: bpy.types.Material,
) -> bpy.types.Object:
    cd = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    cd.dimensions = "3D"
    cd.resolution_u = 6
    cd.bevel_depth = radius
    cd.bevel_resolution = 2
    cd.use_fill_caps = True
    sp = cd.splines.new(type="NURBS")
    sp.points.add(len(points) - 1)
    for idx, (x, y, z) in enumerate(points):
        sp.points[idx].co = (x, y, z, 1.0)
    sp.use_endpoint_u = True

    obj = bpy.data.objects.new(name, cd)
    obj.data.materials.append(material)
    link_exclusively(obj, collection)
    obj.parent = parent
    return obj


def build_robot_cables(
    collection: bpy.types.Collection,
    upper_arm: bpy.types.Object,
    forearm: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Attach clean rubber conduit loops along upper arm & forearm (zero heavy physics sim)."""
    cable_a = _create_dress_cable(
        "ROBOT_Cable_Upper",
        ((-0.10, 0.14, 0.12), (-0.18, 0.17, 0.65), (-0.16, 0.16, 1.25), (-0.10, 0.14, 1.72)),
        0.022,
        collection,
        upper_arm,
        materials["MAT_BlackRubber"],
    )
    cable_b = _create_dress_cable(
        "ROBOT_Cable_Forearm",
        ((0.08, -0.12, 0.10), (0.14, -0.15, 0.62), (0.12, -0.14, 1.18), (0.08, -0.10, 1.54)),
        0.018,
        collection,
        forearm,
        materials["MAT_BlackRubber"],
    )
    return cable_a, cable_b
