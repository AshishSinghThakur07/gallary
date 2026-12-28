"""Matte beveled scientific workbench supporting BEAKER_CENTER (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_HANDOFF_ANCHORS, LAB_ROOM_SPEC
from realism.geometry_refinement import apply_micro_bevel
from realism.material_library import build_all_realistic_materials


def build_laboratory_workbench(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bx, by, bz = LAB_HANDOFF_ANCHORS["LABORATORY_WORKBENCH"]
    dx, dy, dz = LAB_ROOM_SPEC["workbench_size_xyz"]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx, by, bz - dz * 0.5))
    bench = bpy.context.active_object
    bench.name = "LAB_Workbench"
    bench.scale = (dx, dy, dz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bench.data.materials.append(build_all_realistic_materials()["MAT_ArchitecturalIvory"])
    apply_micro_bevel(bench, width_m=0.008, segments=2)
    bench.parent = lab_root
    for c in list(bench.users_collection):
        c.objects.unlink(bench)
    collection.objects.link(bench)
    return bench
