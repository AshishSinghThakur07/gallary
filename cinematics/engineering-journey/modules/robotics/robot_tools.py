"""Modular interchangeable end-effectors (Tools A, B, C) mounted to TOOL_FLANGE."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from modules.environment import link_exclusively


def build_modular_tools(
    collection: bpy.types.Collection,
    flange: bpy.types.Object,
    gripper_root: bpy.types.Object,
    materials: dict[str, bpy.types.Material],
) -> Dict[str, bpy.types.Object]:
    """Create Tool A (precision gripper), Tool B (engine yoke), Tool C (battery frame)."""
    # Tool A reuses the parallel-jaw gripper directly
    tools: Dict[str, bpy.types.Object] = {"TOOL_A_PRECISION": gripper_root}

    # Tool B — wide dual-cradle engine lifting fixture (physically credible heavy load support)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.09))
    yoke = bpy.context.active_object
    yoke.name = "TOOL_B_ENGINE_FIXTURE"
    yoke.dimensions = (0.72, 0.50, 0.055)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    yoke.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(yoke, collection)
    yoke.parent = flange

    for side, sx in (("L", -0.32), ("R", 0.32)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, 0.14))
        arm = bpy.context.active_object
        arm.name = f"TOOL_B_Arm_{side}"
        arm.dimensions = (0.048, 0.14, 0.28)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        arm.data.materials.append(materials["MAT_SignatureOrange"])
        arm.hide_render = True
        link_exclusively(arm, collection)
        arm.parent = yoke

    yoke.hide_render = True
    tools["TOOL_B_ENGINE_FIXTURE"] = yoke

    # Tool C — wide 4-corner battery handling frame matched to 0.92 x 0.68 m pack
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.08))
    bat_frame = bpy.context.active_object
    bat_frame.name = "TOOL_C_BATTERY_FIXTURE"
    bat_frame.dimensions = (0.74, 0.96, 0.05)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bat_frame.data.materials.append(materials["MAT_IndustrialNavy"])
    link_exclusively(bat_frame, collection)
    bat_frame.parent = flange

    for idx, (cx, cy) in enumerate(((-0.33, -0.44), (0.33, -0.44), (-0.33, 0.44), (0.33, 0.44)), start=1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.04, depth=0.10, location=(cx, cy, -0.05))
        pad = bpy.context.active_object
        pad.name = f"TOOL_C_Clamp_{idx:02d}"
        pad.data.materials.append(materials["MAT_BlackRubber"])
        pad.hide_render = True
        link_exclusively(pad, collection)
        pad.parent = bat_frame

    bat_frame.hide_render = True
    tools["TOOL_C_BATTERY_FIXTURE"] = bat_frame

    return tools
