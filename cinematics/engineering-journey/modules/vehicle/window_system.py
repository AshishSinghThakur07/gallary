"""Transmissive windshield, rear glass & panoramic roof glazing (EI-16 / VR-21)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def _make_glass(name: str, loc: tuple[float, float, float], rot: tuple[float, float, float], scale: tuple[float, float, float], parent: bpy.types.Object, col: bpy.types.Collection, mat: bpy.types.Material) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    ensure_clean_shading(obj)
    obj.parent = parent
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def build_window_system(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    glass = build_all_realistic_materials()["MAT_AutomotiveGlass"]
    return {
        "windshield": _make_glass("VEH_Windshield", (0.0, 0.72, 1.15), (0.88, 0.0, 0.0), (1.38, 0.74, 0.014), body_root, collection, glass),
        "rear_glass": _make_glass("VEH_RearGlass", (0.0, -1.28, 1.18), (-0.82, 0.0, 0.0), (1.32, 0.62, 0.014), body_root, collection, glass),
        "side_glass_l": _make_glass("VEH_SideGlass_L", (-0.74, -0.22, 1.14), (0.0, 0.14, 0.0), (0.014, 1.66, 0.44), body_root, collection, glass),
        "side_glass_r": _make_glass("VEH_SideGlass_R", (0.74, -0.22, 1.14), (0.0, -0.14, 0.0), (0.014, 1.66, 0.44), body_root, collection, glass),
    }
