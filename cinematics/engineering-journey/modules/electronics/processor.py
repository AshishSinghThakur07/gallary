"""Original microprocessor package, socket, alignment notch, retention clamp & placement nozzle."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.electronics_config import (
    PCB_TOP_Z,
    PROCESSOR_IHS_SIZE,
    PROCESSOR_PKG_SIZE,
    PROCESSOR_SEATED_Z,
    PROCESSOR_START_Z_OFFSET,
    SOCKET_OUTER_SIZE,
)
from modules.environment import link_exclusively


@dataclass
class ProcessorHandles:
    socket: bpy.types.Object
    package_root: bpy.types.Object
    heat_spreader: bpy.types.Object
    retention_clamp: bpy.types.Object
    placement_tool: bpy.types.Object


def _add_beveled_box(
    name: str,
    size: tuple[float, float, float],
    location: tuple[float, float, float],
    material: bpy.types.Material,
    collection: bpy.types.Collection,
    parent: bpy.types.Object,
    bevel_w: float = 0.0008,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = bevel_w
    bev.segments = 2
    obj.data.materials.clear()
    obj.data.materials.append(material)
    link_exclusively(obj, collection)
    obj.parent = parent
    return obj


def build_processor_assembly(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> ProcessorHandles:
    """Create original semiconductor package & socket (no commercial logos)."""
    socket = _add_beveled_box(
        "ELEC_Processor_Socket",
        SOCKET_OUTER_SIZE,
        (0.0, 0.0, PCB_TOP_Z + SOCKET_OUTER_SIZE[2] * 0.5),
        materials["MAT_DarkSteel"],
        collection,
        root,
        bevel_w=0.0006,
    )

    # Package origin sits cleanly at package center for accurate seating & descent
    pkg_root = _add_beveled_box(
        "ELEC_Processor_Package",
        PROCESSOR_PKG_SIZE,
        (0.0, 0.0, PROCESSOR_SEATED_Z + PROCESSOR_START_Z_OFFSET),
        materials["MAT_IndustrialNavy"],
        collection,
        root,
        bevel_w=0.0005,
    )

    ihs = _add_beveled_box(
        "ELEC_Processor_IHS",
        PROCESSOR_IHS_SIZE,
        (0.0, 0.0, PROCESSOR_PKG_SIZE[2] * 0.5 + PROCESSOR_IHS_SIZE[2] * 0.5),
        materials["MAT_BrushedAluminum"],
        collection,
        pkg_root,
        bevel_w=0.0007,
    )

    # Alignment corner triangle/marker pin (Signature Orange cue, zero logos)
    _add_beveled_box(
        "ELEC_Processor_AlignPin",
        (0.006, 0.006, 0.0012),
        (-PROCESSOR_IHS_SIZE[0] * 0.36, -PROCESSOR_IHS_SIZE[1] * 0.36, PROCESSOR_IHS_SIZE[2] * 0.5 + 0.0006),
        materials["MAT_SignatureOrange"],
        collection,
        ihs,
        bevel_w=0.0002,
    )

    # Hinged retention clamp pivoted cleanly on its -X hinge edge
    clamp_len = SOCKET_OUTER_SIZE[0] * 0.92
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(clamp_len * 0.5, 0.0, 0.0))
    clamp = bpy.context.active_object
    clamp.name = "ELEC_Retention_Clamp"
    clamp.dimensions = (clamp_len, 0.009, 0.0022)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for vert in clamp.data.vertices:
        vert.co.x += clamp_len * 0.5
    clamp.location = (-SOCKET_OUTER_SIZE[0] * 0.5, 0.0, PCB_TOP_Z + SOCKET_OUTER_SIZE[2] + 0.0025)
    clamp.rotation_euler = (0.0, -1.15, 0.0)
    clamp.data.materials.clear()
    clamp.data.materials.append(materials["MAT_MachinedMetal"])
    link_exclusively(clamp, collection)
    clamp.parent = root

    # Compact automated placement nozzle (descends with processor, retracts cleanly)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.011, depth=0.056)
    tool = bpy.context.active_object
    tool.name = "ELEC_Placement_Tool"
    tool.location = (0.0, 0.0, PROCESSOR_SEATED_Z + PROCESSOR_START_Z_OFFSET + 0.036)
    tool.data.materials.clear()
    tool.data.materials.append(materials["MAT_MachinedMetal"])
    link_exclusively(tool, collection)
    tool.parent = root

    return ProcessorHandles(
        socket=socket,
        package_root=pkg_root,
        heat_spreader=ihs,
        retention_clamp=clamp,
        placement_tool=tool,
    )
