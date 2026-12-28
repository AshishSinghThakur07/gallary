"""Authoritative world-space anchor empties placed strictly inside `14_CONTROLS`."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.shot_config import SCENE_ANCHORS
from modules.environment import link_exclusively


def create_scene_anchors(
    controls_collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Create non-rendered empty objects for all 18 authoritative scene anchors."""
    anchors: Dict[str, bpy.types.Object] = {}
    for name, location in SCENE_ANCHORS.items():
        obj_name = f"ANCHOR_{name}"
        obj = bpy.data.objects.get(obj_name)
        if obj is None:
            obj = bpy.data.objects.new(obj_name, None)
            obj.empty_display_type = "PLAIN_AXES"
            obj.empty_display_size = 0.25
            link_exclusively(obj, controls_collection)
        obj.location = location
        obj.hide_render = True
        anchors[name] = obj
    return anchors
