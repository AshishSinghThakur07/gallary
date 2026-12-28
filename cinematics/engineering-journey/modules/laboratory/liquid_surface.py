"""Procedural liquid volume mesh with restrained meniscus & vessel clearance (VR-28)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.fluid_config import BEAKER_SPEC


def meniscus_offset_z(radius_m: float) -> float:
    """Subtle capillary rise strictly near the inner borosilicate wall."""
    inner_r = float(BEAKER_SPEC["inner_radius_m"])
    w = float(BEAKER_SPEC["meniscus_width_m"])
    h = float(BEAKER_SPEC["meniscus_height_m"])
    dist = max(0.0, inner_r - radius_m)
    return h * math.exp(-dist / max(1e-5, w * 0.35))


def create_liquid_surface_mesh(
    name: str,
    collection: bpy.types.Collection,
    material: bpy.types.Material | None = None,
) -> bpy.types.Object:
    """Create concentric ring disc inside beaker keeping explicit glass clearance."""
    rings = int(BEAKER_SPEC["surface_radial_rings"])
    segs = int(BEAKER_SPEC["surface_angular_segments"])
    inner_r = float(BEAKER_SPEC["inner_radius_m"]) - 0.0004  # nested-dielectric clearance
    level_z = float(BEAKER_SPEC["liquid_level_z_m"])

    verts = [(0.0, 0.0, level_z)]
    for ri in range(1, rings + 1):
        r = inner_r * (ri / rings)
        z = level_z + meniscus_offset_z(r)
        for si in range(segs):
            ang = 2.0 * math.pi * si / segs
            verts.append((r * math.cos(ang), r * math.sin(ang), z))

    faces = []
    # Center fan
    for si in range(segs):
        faces.append((0, 1 + si, 1 + ((si + 1) % segs)))
    # Concentric quads
    for ri in range(1, rings):
        row_a = 1 + (ri - 1) * segs
        row_b = 1 + ri * segs
        for si in range(segs):
            sn = (si + 1) % segs
            faces.append((row_a + si, row_b + si, row_b + sn, row_a + sn))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new(name, mesh)
    if material is not None:
        obj.data.materials.append(material)
    collection.objects.link(obj)
    return obj
