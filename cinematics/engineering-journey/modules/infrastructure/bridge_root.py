"""BRIDGE_ROOT master hierarchy constructor (EI-19)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def create_bridge_root(collection: bpy.types.Collection) -> bpy.types.Object:
    root = bpy.data.objects.new("BRIDGE_ROOT", None)
    root.empty_display_type = "PLAIN_AXES"
    root.empty_display_size = 1.2
    collection.objects.link(root)
    return root
