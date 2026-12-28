"""Articulated hand grip anchor controls for steering wheel, door & pipette (EI-22)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]


def build_hand_controls(root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    ctrls: Dict[str, bpy.types.Object] = {}
    for side, sx in (("L", -0.24), ("R", 0.24)):
        emp = bpy.data.objects.new(f"CHAR_HandAnchor_{side}", None)
        emp.empty_display_size = 0.08
        emp.location = (sx, 0.12, 0.92)
        emp.parent = root
        collection.objects.link(emp)
        ctrls[side] = emp
    return ctrls
