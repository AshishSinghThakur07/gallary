"""Isolated body-pitch suspension pivot keeping wheels grounded (EI-17)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def build_suspension_rig(body_root: bpy.types.Object, vehicle_root: bpy.types.Object, collection: bpy.types.Collection) -> bpy.types.Object:
    ctrl = bpy.data.objects.new("BODY_SUSPENSION_CONTROL", None)
    ctrl.empty_display_type = "CUBE"
    ctrl.empty_display_size = 0.28
    ctrl.location = (0.0, 0.0, 0.33)
    ctrl.parent = vehicle_root
    collection.objects.link(ctrl)
    body_root.parent = ctrl
    body_root.location = (0.0, 0.0, -0.33)
    return ctrl
