"""Reusable tire geometry with curved sidewall & silhouette tread grooves (EI-11)."""

from __future__ import annotations

import math

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import RIM_RADIUS_M, TIRE_RADIUS_M, TIRE_WIDTH_M, WHEEL_GEOMETRY_SPEC
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_tire_mesh_data(name: str = "MESH_VEH_Tire_Shared") -> bpy.types.Mesh:
    """Create shared radially symmetric rubber tire mesh with circumferential grooves."""
    existing = bpy.data.meshes.get(name)
    if existing is not None:
        return existing

    radial = int(WHEEL_GEOMETRY_SPEC["tire_radial_segments"])
    half_w = TIRE_WIDTH_M * 0.5
    # Half-profile rotated around X axle: inner bead -> sidewall -> shoulder -> grooved crown
    profile = [
        (-half_w * 0.88, RIM_RADIUS_M),
        (-half_w, RIM_RADIUS_M + 0.045),
        (-half_w * 0.94, TIRE_RADIUS_M - 0.012),
        (-half_w * 0.45, TIRE_RADIUS_M),
        (-half_w * 0.34, TIRE_RADIUS_M - 0.007),  # groove 1
        (-half_w * 0.24, TIRE_RADIUS_M),
        (half_w * 0.24, TIRE_RADIUS_M),
        (half_w * 0.34, TIRE_RADIUS_M - 0.007),   # groove 2
        (half_w * 0.45, TIRE_RADIUS_M),
        (half_w * 0.94, TIRE_RADIUS_M - 0.012),
        (half_w, RIM_RADIUS_M + 0.045),
        (half_w * 0.88, RIM_RADIUS_M),
    ]
    verts = []
    for ri in range(radial):
        ang = 2.0 * math.pi * ri / radial
        ca, sa = math.cos(ang), math.sin(ang)
        for px, pr in profile:
            verts.append((px, pr * ca, pr * sa))
    plen = len(profile)
    faces = []
    for ri in range(radial):
        rn = (ri + 1) % radial
        for pi in range(plen):
            pn = (pi + 1) % plen
            faces.append((ri * plen + pi, rn * plen + pi, rn * plen + pn, ri * plen + pn))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.materials.append(build_all_realistic_materials()["MAT_BlackRubber"])
    mesh.update()
    return mesh
