"""Micro-bevel, normal consistency & distance-tiered cylinder geometry helpers."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.realism_config import CYLINDER_SEGMENTS


def recommended_cylinder_segments(tier: str = "medium") -> int:
    lo, hi = CYLINDER_SEGMENTS.get(tier, CYLINDER_SEGMENTS["medium"])
    return (lo + hi) // 2


def apply_micro_bevel(
    obj: bpy.types.Object,
    width_m: float = 0.004,
    segments: int = 2,
    angle_limit_deg: float = 30.0,
) -> None:
    """Apply restrained manufacturing edge bevels preserving hard-surface crispness."""
    existing = obj.modifiers.get("EI_R01_MicroBevel")
    mod = existing or obj.modifiers.new(name="EI_R01_MicroBevel", type="BEVEL")
    mod.width = width_m
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = angle_limit_deg * 0.017453292519943295


def ensure_clean_shading(obj: bpy.types.Object) -> None:
    """Set smooth shading safely across Blender 3.6 LTS and 4.1+."""
    if obj.type != "MESH" or obj.data is None:
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    if hasattr(mesh, "use_auto_smooth"):
        mesh.use_auto_smooth = True
    mesh.update()
