"""CAMPUS_ROOT hierarchy & spatial anchor empties (EI-21)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.architecture_config import CAMPUS_ANCHORS


def create_campus_root(collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    root = bpy.data.objects.new("CAMPUS_ROOT", None)
    root.empty_display_type = "PLAIN_AXES"
    root.empty_display_size = 1.2
    collection.objects.link(root)
    nodes: Dict[str, bpy.types.Object] = {"CAMPUS_ROOT": root}
    for name, loc in CAMPUS_ANCHORS.items():
        emp = bpy.data.objects.new(f"ANCHOR_{name}", None)
        emp.empty_display_type = "ARROWS"
        emp.empty_display_size = 0.35
        emp.location = loc
        emp.parent = root
        collection.objects.link(emp)
        nodes[name] = emp
    return nodes
