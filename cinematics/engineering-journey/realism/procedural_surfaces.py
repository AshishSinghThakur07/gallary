"""Object-space 3-tier procedural noise builder (zero texture swimming in animation)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def add_object_space_noise(
    nt: bpy.types.NodeTree,
    scale: float,
    detail: float = 3.0,
    roughness: float = 0.55,
    stretched_xyz: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Node:
    """Create stable Object-space NoiseTexture node with optional anisotropic grain scale."""
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = stretched_xyz
    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = detail
    noise.inputs["Roughness"].default_value = roughness
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    return noise
