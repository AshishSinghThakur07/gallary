"""Educational laboratory pipette positioned above BEAKER_CENTER (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_HANDOFF_ANCHORS
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_pipette(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    tx, ty, tz = LAB_HANDOFF_ANCHORS["PIPETTE_TIP"]
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.0025, radius2=0.009, depth=0.16, location=(tx, ty, tz + 0.08))
    pip = bpy.context.active_object
    pip.name = "LAB_Pipette"
    pip.data.materials.append(build_all_realistic_materials()["MAT_LaboratoryGlass"])
    ensure_clean_shading(pip)
    pip.parent = lab_root
    for c in list(pip.users_collection):
        c.objects.unlink(pip)
    collection.objects.link(pip)
    return pip
