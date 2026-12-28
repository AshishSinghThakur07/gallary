"""Engine root transform, chassis mounts, robotic lift lugs & cutaway control empty."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.engine_config import LIFT_LUG_OFFSET_X, LIFT_LUG_Z
from config.shot_config import SCENE_ANCHORS
from modules.environment import link_exclusively


@dataclass
class EngineRootHandles:
    root: bpy.types.Object
    mount_points: bpy.types.Object
    lift_points: bpy.types.Object
    cutaway_controls: bpy.types.Object


def build_engine_root(
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> EngineRootHandles:
    """Create master ENGINE_ROOT anchored to ENGINE_ASSEMBLY_CENTER."""
    root = bpy.data.objects.get("ENGINE_ROOT") or bpy.data.objects.new("ENGINE_ROOT", None)
    root.location = SCENE_ANCHORS["ENGINE_ASSEMBLY_CENTER"]
    link_exclusively(root, collection)

    mounts = bpy.data.objects.new("ENGINE_MOUNT_POINTS", None)
    mounts.empty_display_type = "PLAIN_AXES"
    mounts.empty_display_size = 0.12
    mounts.hide_render = True
    link_exclusively(mounts, collection)
    mounts.parent = root

    lifts = bpy.data.objects.new("ENGINE_LIFT_POINTS", None)
    lifts.empty_display_type = "ARROWS"
    lifts.empty_display_size = 0.12
    lifts.location = (0.0, 0.0, LIFT_LUG_Z)
    lifts.hide_render = True
    link_exclusively(lifts, collection)
    lifts.parent = root

    for side, sx in (("L", -LIFT_LUG_OFFSET_X), ("R", LIFT_LUG_OFFSET_X)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, 0.0))
        lug = bpy.context.active_object
        lug.name = f"ENGINE_LiftLug_{side}"
        lug.dimensions = (0.036, 0.068, 0.038)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        lug.data.materials.append(materials["MAT_SignatureOrange"])
        link_exclusively(lug, collection)
        lug.parent = lifts

    cutaway = bpy.data.objects.new("CUTAWAY_CONTROLS", None)
    cutaway.empty_display_type = "CUBE"
    cutaway.empty_display_size = 0.10
    cutaway.hide_render = True
    link_exclusively(cutaway, collection)
    cutaway.parent = root

    return EngineRootHandles(
        root=root,
        mount_points=mounts,
        lift_points=lifts,
        cutaway_controls=cutaway,
    )
