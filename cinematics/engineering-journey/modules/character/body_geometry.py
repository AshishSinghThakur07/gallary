"""Natural stylized skin material helper delegating to VR-20 specs (EI-22)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import SKIN_SPEC
from config.material_config import hex_to_linear_rgba


def get_student_skin_material() -> bpy.types.Material:
    name = "MAT_StudentSkin"
    existing = bpy.data.materials.get(name)
    if existing is not None:
        return existing
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(str(SKIN_SPEC["base_hex"]))
        bsdf.inputs["Roughness"].default_value = float(SKIN_SPEC["roughness"])
        for cand in ("Subsurface Weight", "Subsurface"):
            if cand in bsdf.inputs:
                bsdf.inputs[cand].default_value = float(SKIN_SPEC["subsurface_weight"])
                break
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = float(SKIN_SPEC["subsurface_scale"])
    return mat
