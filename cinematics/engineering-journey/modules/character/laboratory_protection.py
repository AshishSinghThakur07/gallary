"""Motivated laboratory coat & protective eyewear toggle layer (EI-22 / EI-23)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.character_config import HIP_Z_M, SHOULDER_WIDTH_M
from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_laboratory_protection(parent: bpy.types.Object, head_obj: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, HIP_Z_M + 0.14))
    coat = bpy.context.active_object
    coat.name = "CHAR_Student_LabCoat"
    coat.scale = (SHOULDER_WIDTH_M * 0.88, 0.26, 0.86)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    coat.data.materials.append(mats["MAT_ArchitecturalIvory"])
    apply_micro_bevel(coat, width_m=0.025, segments=2)
    coat.hide_render = True  # revealed via doorway match-cut in EI-23
    coat.parent = parent

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.105, 0.01))
    goggles = bpy.context.active_object
    goggles.name = "CHAR_Student_SafetyGlasses"
    goggles.scale = (0.145, 0.02, 0.042)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    goggles.data.materials.append(mats["MAT_LaboratoryGlass"])
    goggles.hide_render = True
    goggles.parent = head_obj

    for o in (coat, goggles):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        collection.objects.link(o)
    return {"lab_coat": coat, "safety_glasses": goggles}
