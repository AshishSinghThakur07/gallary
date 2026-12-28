"""Subordinate industrial bay dressing: overhead beams, safety lines & vent ducts (AR-05)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_industrial_bay_dressing(collection: bpy.types.Collection) -> List[bpy.types.Object]:
    """Add restrained background structural context framing Zones A-D cleanly."""
    mats = build_all_realistic_materials()
    navy = mats["MAT_IndustrialNavy"]
    orange = mats["MAT_SignatureOrange"]
    created: List[bpy.types.Object] = []

    # Rear structural gantry frame keeping camera front corridor completely open
    for bx in (-8.5, 0.0, 8.5):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx, -6.2, 3.6))
        col_beam = bpy.context.active_object
        col_beam.name = f"AR05_BayColumn_{bx}"
        col_beam.scale = (0.38, 0.38, 7.2)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        col_beam.data.materials.append(navy)
        apply_micro_bevel(col_beam, width_m=0.012, segments=2)
        created.append(col_beam)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -6.2, 7.1))
    header = bpy.context.active_object
    header.name = "AR05_BayHeaderBeam"
    header.scale = (18.0, 0.45, 0.48)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    header.data.materials.append(navy)
    apply_micro_bevel(header, width_m=0.015, segments=2)
    created.append(header)

    # Subtle floor safety perimeter demarcation around robotic rail bay
    for sy in (-2.4, 2.2):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.6, sy, 0.004))
        line = bpy.context.active_object
        line.name = f"AR05_FloorSafetyLine_{sy}"
        line.scale = (7.2, 0.045, 0.004)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        line.data.materials.append(orange)
        created.append(line)

    for obj in created:
        for c in list(obj.users_collection):
            c.objects.unlink(obj)
        collection.objects.link(obj)
    return created
