"""Clean industrial workstation supports for PCB_CENTER and ENGINE_ASSEMBLY_CENTER."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.mechanical_sequence_config import VEHICLE_PROXY_SPEC, WORKSTATION_SPEC
from config.shot_config import SCENE_ANCHORS
from modules.environment import link_exclusively


def _support_box(
    name: str,
    location: tuple[float, float, float],
    size: tuple[float, float, float],
    mat: bpy.types.Material,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    existing = bpy.data.objects.get(name)
    if existing is not None:
        return existing
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = obj.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.010
    bev.segments = 2
    obj.data.materials.append(mat)
    link_exclusively(obj, collection)
    return obj


def build_mechanical_workstation(
    env_collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Build minimalist PCB pedestal & engine support cradle grounded strictly at Z = 0."""
    px, py, pz = SCENE_ANCHORS["PCB_CENTER"]
    pw, pd, ph = WORKSTATION_SPEC["pcb_pedestal_size"]  # type: ignore[misc]
    pcb_stand = _support_box(
        "WS_PCB_Pedestal",
        (px, py, ph * 0.5),
        (pw, pd, ph),
        materials["MAT_DarkSteel"],
        env_collection,
    )
    _ = pz

    ex, ey, _ = SCENE_ANCHORS["ENGINE_ASSEMBLY_CENTER"]
    ew, ed, eh = WORKSTATION_SPEC["engine_cradle_size"]  # type: ignore[misc]
    engine_cradle = _support_box(
        "WS_Engine_Cradle",
        (ex, ey, eh * 0.5),
        (ew, ed, eh),
        materials["MAT_IndustrialNavy"],
        env_collection,
    )
    _support_box(
        "WS_Engine_Cradle_Trim",
        (ex, ey, eh + 0.01),
        (ew * 0.88, 0.05, 0.02),
        materials["MAT_SignatureOrange"],
        env_collection,
    )
    return pcb_stand, engine_cradle


def build_dev_vehicle_proxy(
    controls_collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
    hide_in_final_render: bool = True,
) -> bpy.types.Object:
    """Create development-only vehicle chassis proxy volume for EI-10 engine handoff check."""
    name = str(VEHICLE_PROXY_SPEC["name"])
    existing = bpy.data.objects.get(name)
    if existing is not None:
        return existing

    cx, cy, cz = SCENE_ANCHORS[str(VEHICLE_PROXY_SPEC["anchor"])]
    dims = VEHICLE_PROXY_SPEC["dimensions_xyz_m"]  # type: ignore[assignment]
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, cz))
    proxy = bpy.context.active_object
    proxy.name = name
    proxy.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    proxy.display_type = "WIRE"
    proxy.hide_render = hide_in_final_render
    proxy.data.materials.append(materials["MAT_ArchitecturalIvory"])
    link_exclusively(proxy, controls_collection)
    return proxy
