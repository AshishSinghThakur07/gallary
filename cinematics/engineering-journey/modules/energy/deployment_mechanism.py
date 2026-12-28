"""Solar array support mast, hinges & brace joints (EI-13)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.solar_config import PANEL_SPEC
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_deployment_mechanism(
    array_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    dark_steel = mats["MAT_DarkSteel"]
    alu = mats["MAT_BrushedAluminum"]

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.085, depth=1.82, location=(0.0, 0.0, -0.94))
    mast = bpy.context.active_object
    mast.name = "SOLAR_Support_Mast"
    mast.data.materials.append(dark_steel)
    ensure_clean_shading(mast)
    mast.parent = array_root
    for col in list(mast.users_collection):
        col.objects.unlink(mast)
    collection.objects.link(mast)

    half_x = float(PANEL_SPEC["panel_width_x_m"]) * 0.5 + float(PANEL_SPEC["hinge_clearance_m"])
    hinges: Dict[str, bpy.types.Object] = {"mast": mast}
    for side, sx in (("L", -half_x), ("R", half_x)):
        hinge = bpy.data.objects.new(f"SOLAR_Hinge_{side}", None)
        hinge.empty_display_type = "ARROWS"
        hinge.empty_display_size = 0.16
        hinge.location = (sx, 0.0, 0.0)
        hinge.parent = array_root
        collection.objects.link(hinge)

        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.028, depth=0.45, location=(0.0, 0.0, 0.0), rotation=(1.5708, 0.0, 0.0))
        pin = bpy.context.active_object
        pin.name = f"SOLAR_HingePin_{side}"
        pin.data.materials.append(alu)
        apply_micro_bevel(pin, width_m=0.002, segments=2)
        pin.parent = hinge
        for col in list(pin.users_collection):
            col.objects.unlink(pin)
        collection.objects.link(pin)
        hinges[f"hinge_{side}"] = hinge
    return hinges
