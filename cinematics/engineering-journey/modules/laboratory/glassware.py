"""Shared secondary glassware props on background workbench edge (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_HANDOFF_ANCHORS
from realism.material_library import build_all_realistic_materials


def build_secondary_glassware(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bx, by, bz = LAB_HANDOFF_ANCHORS["LABORATORY_WORKBENCH"]
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.032, depth=0.22, location=(bx - 0.65, by + 0.18, bz + 0.11))
    cyl = bpy.context.active_object
    cyl.name = "LAB_GraduatedCylinder_BG"
    cyl.data.materials.append(build_all_realistic_materials()["MAT_LaboratoryGlass"])
    cyl.parent = lab_root
    for c in list(cyl.users_collection):
        c.objects.unlink(cyl)
    collection.objects.link(cyl)
    return cyl
