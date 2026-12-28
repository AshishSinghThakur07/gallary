"""Smart-casual student shirt, navy trousers & closed shoes (EI-22 / VR-20 textile sheen)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.character_config import HIP_Z_M, SHOULDER_WIDTH_M
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_clothing(parent: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, HIP_Z_M + 0.30))
    torso = bpy.context.active_object
    torso.name = "CHAR_Student_Shirt"
    torso.scale = (SHOULDER_WIDTH_M * 0.82, 0.23, 0.56)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    torso.data.materials.append(mats["MAT_ArchitecturalIvory"])
    apply_micro_bevel(torso, width_m=0.025, segments=2)
    ensure_clean_shading(torso)
    torso.parent = parent

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, HIP_Z_M * 0.52))
    legs = bpy.context.active_object
    legs.name = "CHAR_Student_Trousers"
    legs.scale = (0.31, 0.21, HIP_Z_M * 0.94)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    legs.data.materials.append(mats["MAT_IndustrialNavy"])
    apply_micro_bevel(legs, width_m=0.02, segments=2)
    ensure_clean_shading(legs)
    legs.parent = parent

    for o in (torso, legs):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        collection.objects.link(o)
    return {"shirt": torso, "trousers": legs}
