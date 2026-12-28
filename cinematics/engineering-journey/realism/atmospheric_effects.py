"""Localized opt-in atmospheric volume & dust/bubble policy (strictly zero sparks)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.realism_config import FUTURE_PRESETS


def create_localized_volume_box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    collection: bpy.types.Collection,
    enabled: bool = False,
) -> bpy.types.Object | None:
    """Create bounded ultra-subtle volumetric scattering region (disabled on DRAFT/PREVIEW)."""
    if not enabled:
        return None
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    box = bpy.context.active_object
    box.name = name
    box.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    mat = bpy.data.materials.new(name=f"MAT_{name}_Vol")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Density"].default_value = float(FUTURE_PRESETS["volumetrics"]["final_density"])
    vol.inputs["Anisotropy"].default_value = 0.45
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    box.data.materials.append(mat)

    for col in list(box.users_collection):
        col.objects.unlink(box)
    collection.objects.link(box)
    return box
