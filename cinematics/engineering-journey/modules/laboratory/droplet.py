"""Surface-tension-inspired teardrop droplet builder & deformation profile (VR-28)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.fluid_config import DROPLET_TIMING


def create_droplet_mesh(
    name: str,
    collection: bpy.types.Collection,
    material: bpy.types.Material | None = None,
) -> bpy.types.Object:
    """Create smooth UV sphere ready for scale-elongated pinch & fall animation."""
    radius = float(DROPLET_TIMING["initial_radius_m"])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=radius)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.polygons.foreach_set("use_smooth", [True] * len(obj.data.polygons))
    obj.data.update()
    if material is not None:
        obj.data.materials.append(material)
    for col in list(obj.users_collection):
        col.objects.unlink(obj)
    collection.objects.link(obj)
    return obj
