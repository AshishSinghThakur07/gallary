"""Twin tapered architectural H-towers with crossbeam & orange crown accents (EI-19)."""

from __future__ import annotations

from typing import List

import bpy  # type: ignore[import-not-found]

from config.bridge_config import TOWER_HEIGHT_Z_M, TOWER_LEG_OFFSET_X_M, TOWER_Y_POSITIONS
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_bridge_towers(bridge_root: bpy.types.Object, collection: bpy.types.Collection) -> List[bpy.types.Object]:
    mats = build_all_realistic_materials()
    ivory = mats["MAT_ArchitecturalIvory"]
    orange = mats["MAT_SignatureOrange"]
    towers: List[bpy.types.Object] = []
    for ti, ty in enumerate(TOWER_Y_POSITIONS):
        t_root = bpy.data.objects.new(f"BRG_Tower_{ti + 1}", None)
        t_root.location = (0.0, ty, 0.0)
        t_root.parent = bridge_root
        collection.objects.link(t_root)
        for side, sx in (("L", -TOWER_LEG_OFFSET_X_M), ("R", TOWER_LEG_OFFSET_X_M)):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, TOWER_HEIGHT_Z_M * 0.5 - 0.15))
            leg = bpy.context.active_object
            leg.name = f"BRG_Tower_{ti + 1}_Leg_{side}"
            leg.scale = (0.62, 0.72, TOWER_HEIGHT_Z_M)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            leg.data.materials.append(ivory)
            apply_micro_bevel(leg, width_m=0.015, segments=2)
            ensure_clean_shading(leg)
            leg.parent = t_root
            for c in list(leg.users_collection):
                c.objects.unlink(leg)
            collection.objects.link(leg)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, TOWER_HEIGHT_Z_M - 0.95))
        beam = bpy.context.active_object
        beam.name = f"BRG_Tower_{ti + 1}_Crossbeam"
        beam.scale = (TOWER_LEG_OFFSET_X_M * 2.0 + 0.4, 0.56, 0.52)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        beam.data.materials.append(orange)
        apply_micro_bevel(beam, width_m=0.012, segments=2)
        beam.parent = t_root
        for c in list(beam.users_collection):
            c.objects.unlink(beam)
        collection.objects.link(beam)
        towers.append(t_root)
    return towers
