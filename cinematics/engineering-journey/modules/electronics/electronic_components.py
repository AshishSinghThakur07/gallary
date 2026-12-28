"""Reusable instanced electronic components (ICs, capacitors, SMD banks, headers)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.electronics_config import COMPONENT_LAYOUT, PCB_TOP_Z
from modules.environment import link_exclusively


def _make_shared_box_mesh(name: str, material: bpy.types.Material) -> bpy.types.Mesh:
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    tmp = bpy.context.active_object
    tmp.name = name
    mesh = tmp.data
    mesh.name = name
    mesh.materials.clear()
    mesh.materials.append(material)
    bpy.data.objects.remove(tmp, do_unlink=True)
    return mesh


def _make_shared_cyl_mesh(name: str, material: bpy.types.Material) -> bpy.types.Mesh:
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.5, depth=1.0)
    tmp = bpy.context.active_object
    tmp.name = name
    mesh = tmp.data
    mesh.name = name
    mesh.materials.clear()
    mesh.materials.append(material)
    bpy.data.objects.remove(tmp, do_unlink=True)
    return mesh


def build_electronic_components(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> Dict[str, bpy.types.Object]:
    """Instantiate organized PCB components sharing 4 lightweight reusable meshes."""
    meshes = {
        "ic": _make_shared_box_mesh("MESH_ELEC_IC", materials["MAT_DarkSteel"]),
        "cap_cyl": _make_shared_cyl_mesh("MESH_ELEC_Cap", materials["MAT_BrushedAluminum"]),
        "smd_bank": _make_shared_box_mesh("MESH_ELEC_SMD", materials["MAT_CopperConductor"]),
        "header": _make_shared_box_mesh("MESH_ELEC_Header", materials["MAT_BatteryHousing"]),
    }

    created: Dict[str, bpy.types.Object] = {}
    for spec in COMPONENT_LAYOUT:
        obj = bpy.data.objects.new(spec.id, meshes[spec.kind])
        sx, sy, sz = spec.size_xyz
        obj.scale = (sx, sy, sz)
        obj.location = (spec.local_xy[0], spec.local_xy[1], PCB_TOP_Z + sz * 0.5)
        obj.rotation_euler = (0.0, 0.0, spec.rotation_z)
        link_exclusively(obj, collection)
        obj.parent = root
        created[spec.id] = obj

    return created
