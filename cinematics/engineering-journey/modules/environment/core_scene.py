"""Dedicated Blender scene creation, color management, studio foundation & zone markers."""

from __future__ import annotations

import random
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.environment_config import (
    COLOR_MANAGEMENT_CONFIG,
    ENVIRONMENT_ZONES,
    STUDIO_FLOOR_SPEC,
)
from config.scene_config import (
    COLLECTIONS,
    GROUND_Z,
    NON_RENDER_COLLECTIONS,
    RANDOM_SEED,
    SCENE_NAME,
    UNIT_SCALE_LENGTH,
    UNIT_SYSTEM,
)


def resolve_eevee_engine() -> str:
    available = {
        e.identifier
        for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items
    }
    if "BLENDER_EEVEE" in available:
        return "BLENDER_EEVEE"
    if "BLENDER_EEVEE_NEXT" in available:
        return "BLENDER_EEVEE_NEXT"
    return next(iter(available))


def configure_color_management(scene: bpy.types.Scene) -> str:
    cm = scene.view_settings
    scene.display_settings.display_device = COLOR_MANAGEMENT_CONFIG["display_device"]
    cm.exposure = COLOR_MANAGEMENT_CONFIG["exposure"]
    cm.gamma = COLOR_MANAGEMENT_CONFIG["gamma"]

    try:
        cm.view_transform = COLOR_MANAGEMENT_CONFIG["preferred_view_transform"]
        chosen = COLOR_MANAGEMENT_CONFIG["preferred_view_transform"]
        try:
            cm.look = COLOR_MANAGEMENT_CONFIG["preferred_look"]
        except TypeError:
            cm.look = "None"
    except TypeError:
        cm.view_transform = COLOR_MANAGEMENT_CONFIG["fallback_view_transform"]
        chosen = COLOR_MANAGEMENT_CONFIG["fallback_view_transform"]
        try:
            cm.look = COLOR_MANAGEMENT_CONFIG["fallback_look"]
        except TypeError:
            cm.look = "None"
    return chosen


def get_or_create_project_scene(scene_name: str = SCENE_NAME) -> bpy.types.Scene:
    random.seed(RANDOM_SEED)
    scene = bpy.data.scenes.get(scene_name) or bpy.data.scenes.new(name=scene_name)
    if bpy.context.window is not None:
        bpy.context.window.scene = scene
    scene.unit_settings.system = UNIT_SYSTEM
    scene.unit_settings.scale_length = UNIT_SCALE_LENGTH
    scene.render.engine = resolve_eevee_engine()
    configure_color_management(scene)
    return scene


def setup_collections(scene: bpy.types.Scene) -> Dict[str, bpy.types.Collection]:
    root = scene.collection
    result: Dict[str, bpy.types.Collection] = {}
    for col_name in COLLECTIONS:
        col = bpy.data.collections.get(col_name) or bpy.data.collections.new(name=col_name)
        if col.name not in root.children:
            root.children.link(col)
        col.hide_render = col_name in NON_RENDER_COLLECTIONS
        result[col_name] = col
    return result


def link_exclusively(obj: bpy.types.Object, collection: bpy.types.Collection) -> None:
    for existing in list(obj.users_collection):
        existing.objects.unlink(obj)
    collection.objects.link(obj)


def _ensure_box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    material: bpy.types.Material,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    existing = bpy.data.objects.get(name)
    if existing is not None:
        return existing
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new(name="Bevel", type="BEVEL")
    bevel.width = 0.008
    bevel.segments = 2
    obj.data.materials.clear()
    obj.data.materials.append(material)
    link_exclusively(obj, collection)
    return obj


def setup_world_and_ground(
    scene: bpy.types.Scene,
    env_collection: bpy.types.Collection,
    controls_collection: bpy.types.Collection,
    navy_material: bpy.types.Material,
    ivory_material: bpy.types.Material,
    orange_material: bpy.types.Material,
) -> bpy.types.Object:
    world = bpy.data.worlds.get(f"{SCENE_NAME}_World") or bpy.data.worlds.new(
        f"{SCENE_NAME}_World"
    )
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg is not None:
        bg.inputs[0].default_value = COLOR_MANAGEMENT_CONFIG["world_bg_linear_rgba"]
        bg.inputs[1].default_value = COLOR_MANAGEMENT_CONFIG["world_strength"]
    scene.world = world

    ground_name = "ENV_Ground_Reference"
    ground = bpy.data.objects.get(ground_name)
    if ground is None:
        # Keep studio floor strictly in Zones A-D (y=-30..10) & recessed slightly below roadway
        # so it never Z-fights asphalt or covers the open river channel (y=20..42) under the bridge.
        bpy.ops.mesh.primitive_plane_add(
            size=1.0,
            location=(0.0, -10.0, GROUND_Z - 0.045),
        )
        ground = bpy.context.active_object
        ground.name = ground_name
        ground.scale = (STUDIO_FLOOR_SPEC["ground_size_m"], 40.0, 1.0)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        ground.data.materials.clear()
        ground.data.materials.append(navy_material)
        link_exclusively(ground, env_collection)

    bx, by, bz = STUDIO_FLOOR_SPEC["bay_pad_center"]
    bw = STUDIO_FLOOR_SPEC["bay_pad_width_x"]
    bl = STUDIO_FLOOR_SPEC["bay_pad_length_y"]
    bh = STUDIO_FLOOR_SPEC["bay_pad_height_z"]
    _ensure_box("ENV_Assembly_Bay_Base", (bx, by, bz), (bw, bl, bh), navy_material, env_collection)
    _ensure_box(
        "ENV_Assembly_Bay_DatumStrip_Front",
        (bx, by + bl / 2.0 - 0.04, 0.005),
        (bw - 0.4, 0.06, 0.01),
        ivory_material,
        env_collection,
    )
    _ensure_box(
        "ENV_Assembly_Bay_Accent_Guide",
        (0.0, 0.0, 0.006),
        (0.05, 5.4, 0.012),
        orange_material,
        env_collection,
    )

    for zone in ENVIRONMENT_ZONES:
        anchor_name = f"CTRL_{zone.code}_Origin"
        if bpy.data.objects.get(anchor_name) is None:
            empty = bpy.data.objects.new(anchor_name, None)
            empty.empty_display_type = "PLAIN_AXES"
            empty.empty_display_size = 0.6
            empty.location = zone.origin
            link_exclusively(empty, controls_collection)

    return ground
