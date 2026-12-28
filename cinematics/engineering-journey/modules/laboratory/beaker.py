"""Double-walled borosilicate laboratory beaker with physical rim thickness (EI-24 / VR-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.fluid_config import BEAKER_SPEC
from config.laboratory_config import LAB_HANDOFF_ANCHORS
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_beaker(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    bx, by, bz = LAB_HANDOFF_ANCHORS["BEAKER_CENTER"]
    r_out = float(BEAKER_SPEC["outer_radius_m"])
    wall = float(BEAKER_SPEC["wall_thickness_m"])
    h = float(BEAKER_SPEC["height_m"])

    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r_out, depth=h, end_fill_type="NOTHING", location=(bx, by, bz + h * 0.5))
    vessel = bpy.context.active_object
    vessel.name = "LAB_Beaker_Borosilicate"
    sol = vessel.modifiers.new(name="GlassWallThickness", type="SOLIDIFY")
    sol.thickness = wall
    sol.offset = -1.0  # inward thickness preserving outer radius
    vessel.data.materials.append(build_all_realistic_materials()["MAT_LaboratoryGlass"])
    ensure_clean_shading(vessel)
    vessel.parent = lab_root
    for c in list(vessel.users_collection):
        c.objects.unlink(vessel)
    collection.objects.link(vessel)
    return vessel
