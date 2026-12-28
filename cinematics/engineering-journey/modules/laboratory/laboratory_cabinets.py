"""Minimal Deep Navy background laboratory storage cabinets (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_laboratory_cabinets(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-2.4, 60.4, 0.72))
    cab = bpy.context.active_object
    cab.name = "LAB_StorageCabinet_BG"
    cab.scale = (2.6, 0.65, 1.1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    cab.data.materials.append(build_all_realistic_materials()["MAT_IndustrialNavy"])
    cab.parent = lab_root
    for c in list(cab.users_collection):
        c.objects.unlink(cab)
    collection.objects.link(cab)
    return cab
