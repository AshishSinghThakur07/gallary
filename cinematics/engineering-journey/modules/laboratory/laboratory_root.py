"""LABORATORY_ROOT master hierarchy & EI-25/26 anchor empties (EI-24)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.laboratory_config import LAB_HANDOFF_ANCHORS


def create_laboratory_root(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    root = bpy.data.objects.new("LABORATORY_ROOT", None)
    collection.objects.link(root)
    nodes: Dict[str, bpy.types.Object] = {"LABORATORY_ROOT": root}
    for name, loc in LAB_HANDOFF_ANCHORS.items():
        emp = bpy.data.objects.new(name, None)
        emp.empty_display_type = "ARROWS"
        emp.empty_display_size = 0.08
        emp.location = loc
        emp.parent = root
        collection.objects.link(emp)
        nodes[name] = emp
    return nodes
