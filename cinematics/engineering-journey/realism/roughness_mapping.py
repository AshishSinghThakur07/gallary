"""Physically grounded roughness range mapper preventing flat plastic or grunge noise."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def attach_roughness_map(
    nt: bpy.types.NodeTree,
    bsdf: bpy.types.Node,
    factor_socket: bpy.types.NodeSocket,
    rough_min: float,
    rough_max: float,
) -> None:
    if "Roughness" not in bsdf.inputs:
        return
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.25
    mr.inputs["From Max"].default_value = 0.75
    mr.inputs["To Min"].default_value = max(0.02, rough_min)
    mr.inputs["To Max"].default_value = min(0.98, rough_max)
    nt.links.new(factor_socket, mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])
