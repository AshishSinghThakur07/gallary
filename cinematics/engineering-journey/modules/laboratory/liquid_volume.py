"""Contained liquid cylinder volume delegating surface geometry to VR-28 (EI-25)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.fluid_config import BEAKER_SPEC
from config.laboratory_config import LAB_HANDOFF_ANCHORS
from modules.laboratory.liquid_materials import get_laboratory_optical_materials
from modules.laboratory.liquid_surface import create_liquid_surface_mesh


def build_liquid_volume(lab_root: bpy.types.Object, collection: bpy.types.Collection) -> dict[str, bpy.types.Object]:
    mats = get_laboratory_optical_materials()
    bx, by, bz = LAB_HANDOFF_ANCHORS["BEAKER_CENTER"]
    inner_r = float(BEAKER_SPEC["inner_radius_m"]) - 0.0004
    h = float(BEAKER_SPEC["liquid_level_z_m"])

    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=inner_r, depth=h, location=(bx, by, bz + h * 0.5))
    vol = bpy.context.active_object
    vol.name = "LAB_Liquid_Volume"
    vol.data.materials.append(mats["liquid"])
    vol.parent = lab_root
    for c in list(vol.users_collection):
        c.objects.unlink(vol)
    collection.objects.link(vol)

    surf = create_liquid_surface_mesh("LAB_Liquid_Surface", collection, mats["liquid"])
    surf.location = (bx, by, bz)
    surf.parent = lab_root
    return {"volume": vol, "surface": surf}
