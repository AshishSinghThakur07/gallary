"""Restrained background microscope & test-tube rack silhouettes (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_HANDOFF_ANCHORS
from realism.material_library import build_all_realistic_materials


def build_scientific_instruments(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bx, by, bz = LAB_HANDOFF_ANCHORS["LABORATORY_WORKBENCH"]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx + 0.72, by + 0.14, bz + 0.16))
    micro = bpy.context.active_object
    micro.name = "LAB_Microscope_BG"
    micro.scale = (0.18, 0.22, 0.32)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    micro.data.materials.append(build_all_realistic_materials()["MAT_BrushedAluminum"])
    micro.parent = lab_root
    for c in list(micro.users_collection):
        c.objects.unlink(micro)
    collection.objects.link(micro)
    return micro
