"""Linear floor rail, carriage base, rotating turret & activation LED."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.robotics_config import (
    BASE_HEIGHT_Z,
    RAIL_HEIGHT_Z,
    RAIL_LENGTH_X,
    RAIL_X_MAX,
    RAIL_X_MIN,
    RAIL_Y,
    TURRET_HEIGHT_Z,
)
from modules.environment import link_exclusively


def build_robot_base(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object, bpy.types.Object]:
    """Build floor linear track, sliding base carriage, yaw turret & status LED."""
    rail_mid_x = (RAIL_X_MIN + RAIL_X_MAX) * 0.5
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(rail_mid_x, RAIL_Y, RAIL_HEIGHT_Z * 0.5))
    rail = bpy.context.active_object
    rail.name = "ROBOT_RAIL"
    rail.dimensions = (RAIL_LENGTH_X, 0.96, RAIL_HEIGHT_Z)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev = rail.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.012
    bev.segments = 2
    rail.data.materials.append(materials["MAT_DarkSteel"])
    link_exclusively(rail, collection)
    rail.parent = root

    # Twin brushed guideways atop rail (local coords relative to rail center!)
    for idx, dy in enumerate((-0.34, 0.34), start=1):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, dy, RAIL_HEIGHT_Z * 0.5 + 0.015))
        guide = bpy.context.active_object
        guide.name = f"ROBOT_RailGuide_{idx:02d}"
        guide.dimensions = (RAIL_LENGTH_X - 0.16, 0.07, 0.03)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        guide.data.materials.append(materials["MAT_BrushedAluminum"])
        link_exclusively(guide, collection)
        guide.parent = rail

    # Sliding carriage base (slides strictly along X inside ROBOT_RAIL envelope)
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.46, depth=BASE_HEIGHT_Z)
    base = bpy.context.active_object
    base.name = "ROBOT_BASE"
    base.location = (-2.60, RAIL_Y, RAIL_HEIGHT_Z + BASE_HEIGHT_Z * 0.5)
    base.data.materials.append(materials["MAT_IndustrialNavy"])
    link_exclusively(base, collection)
    base.parent = root

    # Rotating turret pivoted strictly around base center Z axis
    turret = bpy.data.objects.new("BASE_ROTATION", None)
    turret.empty_display_type = "ARROWS"
    turret.empty_display_size = 0.35
    turret.location = (0.0, 0.0, BASE_HEIGHT_Z * 0.5)
    turret.hide_render = True
    link_exclusively(turret, collection)
    turret.parent = base

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.34, depth=TURRET_HEIGHT_Z)
    turret_body = bpy.context.active_object
    turret_body.name = "ROBOT_Turret_Housing"
    turret_body.location = (0.0, 0.0, TURRET_HEIGHT_Z * 0.5)
    turret_body.data.materials.append(materials["MAT_SignatureOrange"])
    link_exclusively(turret_body, collection)
    turret_body.parent = turret

    # Small activation status indicator ring on turret front
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.33, 0.0, TURRET_HEIGHT_Z * 0.72))
    status_led = bpy.context.active_object
    status_led.name = "ROBOT_Status_LED"
    status_led.dimensions = (0.03, 0.16, 0.035)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    led_mat = materials["MAT_StatusIndicator"].copy()
    led_mat.name = "MAT_ROBOT_Status_LED"
    status_led.data.materials.append(led_mat)
    link_exclusively(status_led, collection)
    status_led.parent = turret

    return rail, base, turret, status_led
