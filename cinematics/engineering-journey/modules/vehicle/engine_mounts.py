"""Rubber-isolated engine mounting brackets receiving EI-08 inline-4 block (EI-12)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import ENGINE_BAY_CENTER_LOCAL
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_engine_mounts(
    engine_bay_empty: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    ex, ey, ez = ENGINE_BAY_CENTER_LOCAL
    parts: Dict[str, bpy.types.Object] = {}
    for label, dx, dy in (("FL", -0.24, 0.16), ("FR", 0.24, 0.16), ("RL", -0.24, -0.18), ("RR", 0.24, -0.18)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.036, depth=0.055, location=(ex + dx, ey + dy, ez - 0.14))
        mount = bpy.context.active_object
        mount.name = f"VEH_EngineMount_{label}"
        mount.data.materials.append(mats["MAT_BlackRubber"])
        apply_micro_bevel(mount, width_m=0.002, segments=2)
        ensure_clean_shading(mount)
        mount.parent = engine_bay_empty
        for col in list(mount.users_collection):
            col.objects.unlink(mount)
        collection.objects.link(mount)
        parts[label] = mount
    return parts
