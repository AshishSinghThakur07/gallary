"""Procedural studio reflection dome (zero unverified external HDRI dependencies).

Uses `LightPath.IsCameraRay` to keep visible camera background clean Deep Navy
while feeding balanced soft neutral studio reflections into metals & glass.
"""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def setup_procedural_studio_world(scene: bpy.types.Scene) -> bpy.types.World:
    world = scene.world or bpy.data.worlds.new("RRGI_Studio_World")
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    lp = nt.nodes.new("ShaderNodeLightPath")

    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.0052, 0.0116, 0.0369, 1.0)  # Deep Navy
    bg_cam.inputs["Strength"].default_value = 0.65

    # Soft cool-warm studio reflection environment for clearcoat & machined metals
    bg_refl = nt.nodes.new("ShaderNodeBackground")
    bg_refl.inputs["Strength"].default_value = 0.85

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[0].color = (0.02, 0.04, 0.09, 1.0)
    ramp.color_ramp.elements[1].position = 0.82
    ramp.color_ramp.elements[1].color = (0.94, 0.90, 0.82, 1.0)

    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg_refl.inputs["Color"])

    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_refl.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])

    scene.world = world
    return world
