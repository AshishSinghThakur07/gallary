"""Original minimal digital dashboard cluster (speed starts at 0 km/h, EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_body_config import DASHBOARD_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_dashboard(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.58, 0.80))
    dash = bpy.context.active_object
    dash.name = "VEH_Dashboard"
    dash.scale = (1.42, 0.36, 0.22)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    dash.data.materials.append(mats["MAT_IndustrialNavy"])
    apply_micro_bevel(dash, width_m=0.012, segments=2)
    ensure_clean_shading(dash)
    dash.parent = body_root
    for c in list(dash.users_collection):
        c.objects.unlink(dash)
    collection.objects.link(dash)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=DASHBOARD_SPEC["cluster_local_pos"])
    screen = bpy.context.active_object
    screen.name = "VEH_InstrumentCluster"
    screen.scale = DASHBOARD_SPEC["screen_size_xyz"]
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    screen.data.materials.append(mats["MAT_StatusIndicator"])
    screen[str(DASHBOARD_SPEC["shared_speed_property"])] = float(DASHBOARD_SPEC["initial_speed_kmh"])
    screen.parent = dash
    for c in list(screen.users_collection):
        c.objects.unlink(screen)
    collection.objects.link(screen)
    return {"dashboard": dash, "cluster": screen}
