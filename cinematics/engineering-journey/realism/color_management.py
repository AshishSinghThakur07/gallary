"""Unified AgX/Filmic color grading & restrained compositor setup (zero grain/vignette)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.realism_config import COLOR_GRADE_CONFIG


def apply_color_grading(scene: bpy.types.Scene, enable_compositor: bool = False) -> str:
    cm = scene.view_settings
    scene.display_settings.display_device = "sRGB"
    cm.exposure = float(COLOR_GRADE_CONFIG["exposure"])
    cm.gamma = float(COLOR_GRADE_CONFIG["gamma"])

    try:
        cm.view_transform = str(COLOR_GRADE_CONFIG["preferred_view_transform"])
        chosen = str(COLOR_GRADE_CONFIG["preferred_view_transform"])
        try:
            cm.look = str(COLOR_GRADE_CONFIG["preferred_look"])
        except TypeError:
            cm.look = "None"
    except TypeError:
        cm.view_transform = str(COLOR_GRADE_CONFIG["fallback_view_transform"])
        chosen = str(COLOR_GRADE_CONFIG["fallback_view_transform"])
        try:
            cm.look = str(COLOR_GRADE_CONFIG["fallback_look"])
        except TypeError:
            cm.look = "None"

    scene.use_nodes = enable_compositor
    if enable_compositor and scene.node_tree is not None:
        nt = scene.node_tree
        nt.nodes.clear()
        rl = nt.nodes.new("CompositorNodeRLayers")
        glare = nt.nodes.new("CompositorNodeGlare")
        glare.glare_type = "FOG_GLOW"
        glare.quality = "MEDIUM"
        glare.threshold = float(COLOR_GRADE_CONFIG["glare_threshold"])
        glare.mix = float(COLOR_GRADE_CONFIG["glare_mix"])
        hsv = nt.nodes.new("CompositorNodeHueSat")
        hsv.inputs["Saturation"].default_value = float(COLOR_GRADE_CONFIG["saturation"])
        comp = nt.nodes.new("CompositorNodeComposite")
        nt.links.new(rl.outputs["Image"], glare.inputs["Image"])
        nt.links.new(glare.outputs["Image"], hsv.inputs["Image"])
        nt.links.new(hsv.outputs["Image"], comp.inputs["Image"])

    return chosen
