"""Output connector, cable harness & robotic controller housing for the EI-07 handoff."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.electronics_config import (
    CONTROLLER_OFFSET_LOCAL,
    CONTROLLER_SIZE,
    PCB_TOP_Z,
)
from modules.environment import link_exclusively


@dataclass
class ControllerHandles:
    output_connector: bpy.types.Object
    cable_harness: bpy.types.Object
    cable_signal_pulse: bpy.types.Object
    controller_box: bpy.types.Object
    controller_status_bar: bpy.types.Object


def build_robot_controller_handoff(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> ControllerHandles:
    """Create cable harness bridging PCB output header straight toward ROBOT_BASE."""
    # Output connector cap mating flush to HDR_Robot_Out (+X edge)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.128, 0.032, PCB_TOP_Z + 0.011))
    connector = bpy.context.active_object
    connector.name = "ELEC_Output_Connector"
    connector.dimensions = (0.018, 0.038, 0.012)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    connector.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(connector, collection)
    connector.parent = root

    cx, cy, cz = CONTROLLER_OFFSET_LOCAL
    cable_pts = (
        (0.136, 0.032, PCB_TOP_Z + 0.010),
        (0.175, 0.056, PCB_TOP_Z + 0.018),
        (cx - CONTROLLER_SIZE[0] * 0.5 - 0.02, cy - 0.01, cz + 0.018),
        (cx - CONTROLLER_SIZE[0] * 0.5, cy, cz + 0.010),
    )

    def _make_cable(name: str, radius: float, mat: bpy.types.Material) -> bpy.types.Object:
        cd = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
        cd.dimensions = "3D"
        cd.resolution_u = 8
        cd.bevel_depth = radius
        cd.bevel_resolution = 3
        cd.use_fill_caps = True
        sp = cd.splines.new(type="NURBS")
        sp.points.add(len(cable_pts) - 1)
        for i, (px, py, pz) in enumerate(cable_pts):
            sp.points[i].co = (px, py, pz, 1.0)
        sp.use_endpoint_u = True
        obj = bpy.data.objects.new(name, cd)
        obj.data.materials.append(mat)
        link_exclusively(obj, collection)
        obj.parent = root
        return obj

    harness = _make_cable("ELEC_Cable_Harness", 0.006, materials["MAT_BlackRubber"])
    pulse = _make_cable("SIG_Cable_Pulse", 0.0028, materials["MAT_StatusIndicator"])
    pulse.data.bevel_factor_start = 0.0
    pulse.data.bevel_factor_end = 0.0

    # Compact industrial robotic controller housing
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, cz))
    box = bpy.context.active_object
    box.name = "ELEC_Robot_Controller"
    box.dimensions = CONTROLLER_SIZE
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = box.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.004
    bev.segments = 2
    box.data.materials.append(materials["MAT_IndustrialNavy"])
    link_exclusively(box, collection)
    box.parent = root

    # Status bar on controller front face signaling readiness for EI-07
    bpy.ops.mesh.primitive_cube_add(
        size=1.0,
        location=(cx, cy - CONTROLLER_SIZE[1] * 0.5 - 0.001, cz + CONTROLLER_SIZE[2] * 0.24),
    )
    bar = bpy.context.active_object
    bar.name = "ELEC_Controller_StatusBar"
    bar.dimensions = (CONTROLLER_SIZE[0] * 0.65, 0.0025, 0.006)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bar_mat = materials["MAT_StatusIndicator"].copy()
    bar_mat.name = "MAT_ELEC_Controller_StatusBar"
    bar.data.materials.append(bar_mat)
    link_exclusively(bar, collection)
    bar.parent = root

    return ControllerHandles(
        output_connector=connector,
        cable_harness=harness,
        cable_signal_pulse=pulse,
        controller_box=box,
        controller_status_bar=bar,
    )
