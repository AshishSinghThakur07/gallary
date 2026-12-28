"""Institutional proxy massing & arrival parking zone setup (EI-20 -> replaced EI-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.automotive_sequence_config import INSTITUTION_PROXY_SPEC
from realism.material_library import build_all_realistic_materials


def build_institution_proxy(collection: bpy.types.Collection) -> bpy.types.Object:
    existing = bpy.data.objects.get(str(INSTITUTION_PROXY_SPEC["name"]))
    if existing is not None:
        return existing
    lx, ly, lz = INSTITUTION_PROXY_SPEC["location"]
    dx, dy, dz = INSTITUTION_PROXY_SPEC["dimensions_xyz_m"]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(lx, ly + dy * 0.5, dz * 0.5))
    proxy = bpy.context.active_object
    proxy.name = str(INSTITUTION_PROXY_SPEC["name"])
    proxy.scale = (dx, dy, dz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    proxy.data.materials.append(build_all_realistic_materials()["MAT_ArchitecturalIvory"])
    for c in list(proxy.users_collection):
        c.objects.unlink(proxy)
    collection.objects.link(proxy)
    return proxy
