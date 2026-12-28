"""Hardware-aware render profile applicator: DRAFT, PREVIEW, FINAL_EEVEE & FINAL_CYCLES."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.realism_config import REALISM_PROFILES
from realism.camera_optics import configure_motion_blur
from realism.color_management import apply_color_grading


def apply_realism_profile(scene: bpy.types.Scene, profile_id: str) -> None:
    if profile_id not in REALISM_PROFILES:
        raise KeyError(f"Unknown realism profile: {profile_id!r}")
    p = REALISM_PROFILES[profile_id]

    scene.render.resolution_x = p.width
    scene.render.resolution_y = p.height
    scene.render.resolution_percentage = 100
    scene.render.fps = p.fps
    configure_motion_blur(scene, p.use_motion_blur)
    apply_color_grading(scene, enable_compositor=p.use_compositor)

    if p.engine == "CYCLES":
        scene.render.engine = "CYCLES"
        scene.cycles.device = "CPU"
        scene.cycles.samples = p.samples
        scene.cycles.use_denoising = p.use_denoising
        scene.cycles.max_bounces = p.cycles_max_bounces
        scene.cycles.diffuse_bounces = 2
        scene.cycles.glossy_bounces = 3
        scene.cycles.transmission_bounces = 4
        return

    from modules.environment.core_scene import resolve_eevee_engine

    scene.render.engine = resolve_eevee_engine()
    eevee = getattr(scene, "eevee", None)
    if eevee is None:
        return
    if hasattr(eevee, "taa_render_samples"):
        eevee.taa_render_samples = p.samples
    if hasattr(eevee, "shadow_cube_size"):
        eevee.shadow_cube_size = p.shadow_size
    if hasattr(eevee, "use_raytracing"):
        eevee.use_raytracing = p.use_raytracing
    if hasattr(eevee, "use_ssr"):
        eevee.use_ssr = p.use_raytracing
    if hasattr(eevee, "use_ssr_refraction"):
        eevee.use_ssr_refraction = p.use_raytracing
    if hasattr(eevee, "use_volumetric_lights"):
        eevee.use_volumetric_lights = p.use_volumetrics
