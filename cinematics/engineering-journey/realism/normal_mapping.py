"""Restrained procedural Bump & Non-Color tangent-space NormalMap helpers."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def attach_procedural_bump(
    nt: bpy.types.NodeTree,
    bsdf: bpy.types.Node,
    height_socket: bpy.types.NodeSocket,
    strength: float,
    distance: float = 0.006,
) -> None:
    if strength <= 0.0 or "Normal" not in bsdf.inputs:
        return
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = min(0.18, strength)
    bump.inputs["Distance"].default_value = distance
    nt.links.new(height_socket, bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def attach_tangent_normal_image(
    nt: bpy.types.NodeTree,
    bsdf: bpy.types.Node,
    image_path: str,
    strength: float = 0.35,
) -> None:
    """Attach optional tangent-space normal map enforcing Non-Color interpretation."""
    img = bpy.data.images.load(image_path, check_existing=True)
    img.colorspace_settings.name = "Non-Color"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = strength
    nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
    nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
