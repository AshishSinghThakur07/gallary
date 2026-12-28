"""Stylized Signature Orange electrical signal overlays & restrained LED indicators."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.electronics_config import PCB_TOP_Z, STATUS_INDICATORS, TRACE_ROUTES
from modules.electronics.circuit_traces import create_trace_curve
from modules.environment import link_exclusively


@dataclass
class SignalHandles:
    signal_curves: Dict[str, bpy.types.Object]
    indicator_objs: Dict[str, bpy.types.Object]


def build_electrical_signals(
    root: bpy.types.Object,
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> SignalHandles:
    """Create progressive curve-reveal signal overlays (no lightning/fantasy effects)."""
    signal_curves: Dict[str, bpy.types.Object] = {}
    for route in TRACE_ROUTES:
        obj = create_trace_curve(
            name=f"SIG_{route.id}",
            points_xy=route.points_xy,
            z_height=PCB_TOP_Z + 0.0014,
            bevel_depth=route.width_m * 0.58,
            material=materials["MAT_StatusIndicator"],
            collection=collection,
            parent=root,
        )
        obj.data.bevel_factor_start = 0.0
        obj.data.bevel_factor_end = 0.0
        signal_curves[route.id] = obj

    indicator_objs: Dict[str, bpy.types.Object] = {}
    for led_id, (lx, ly), _, _ in STATUS_INDICATORS:
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(lx, ly, PCB_TOP_Z + 0.0016))
        led = bpy.context.active_object
        led.name = led_id
        led.dimensions = (0.006, 0.004, 0.0024)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        # Clone material per indicator so individual LED ramps animate independently
        led_mat = materials["MAT_StatusIndicator"].copy()
        led_mat.name = f"MAT_{led_id}"
        led.data.materials.clear()
        led.data.materials.append(led_mat)
        link_exclusively(led, collection)
        led.parent = root
        indicator_objs[led_id] = led

    return SignalHandles(signal_curves=signal_curves, indicator_objs=indicator_objs)
