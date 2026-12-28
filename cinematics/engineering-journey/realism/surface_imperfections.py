"""Subtle manufacturing imperfections: circular lathe rings, brushed grain & micro wear."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from realism.procedural_surfaces import add_object_space_noise


def build_imperfection_signal(
    nt: bpy.types.NodeTree,
    pattern: str,
    base_scale: float,
) -> bpy.types.NodeSocket:
    """Return a scalar [0..1] procedural imperfection factor matching manufacturing method."""
    if pattern == "circular_machining":
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        wave = nt.nodes.new("ShaderNodeTexWave")
        wave.wave_type = "RINGS"
        wave.rings_direction = "Z"
        wave.inputs["Scale"].default_value = base_scale
        wave.inputs["Distortion"].default_value = 0.35
        wave.inputs["Detail"].default_value = 1.5
        nt.links.new(tex_coord.outputs["Object"], wave.inputs["Vector"])
        return wave.outputs["Fac"]

    if pattern == "brushed_linear":
        noise = add_object_space_noise(
            nt,
            scale=base_scale,
            detail=2.5,
            roughness=0.5,
            stretched_xyz=(1.0, 14.0, 1.0),
        )
        return noise.outputs["Fac"]

    noise = add_object_space_noise(nt, scale=base_scale, detail=3.0, roughness=0.55)
    return noise.outputs["Fac"]
