"""Recoverable exploded-view transform controller reusable in EI-08 & EI-10."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.engine_config import EXPLODED_TRANSFORMS


def _lerp_vec(a: tuple[float, float, float], b: tuple[float, float, float], t: float) -> tuple[float, float, float]:
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def apply_exploded_state(
    parts: Dict[str, bpy.types.Object],
    piston_roots: list[bpy.types.Object],
    rod_roots: list[bpy.types.Object],
    factor: float,
) -> None:
    """Interpolate every engine component cleanly between assembled (0.0) and exploded (1.0)."""
    t = max(0.0, min(1.0, factor))
    for part_id, spec in EXPLODED_TRANSFORMS.items():
        if part_id in parts:
            parts[part_id].location = _lerp_vec(spec.assembled_local, spec.exploded_local, t)

    p_off = EXPLODED_TRANSFORMS["PISTON_ROW"].exploded_local[2] * t
    r_off = EXPLODED_TRANSFORMS["ROD_ROW"].exploded_local[2] * t
    for p_root in piston_roots:
        p_root.location.z = float(p_root.get("assembled_z", p_root.location.z)) + p_off
    for r_root in rod_roots:
        r_root.location.z = float(r_root.get("assembled_z", r_root.location.z)) + r_off


def cache_assembled_heights(
    piston_roots: list[bpy.types.Object],
    rod_roots: list[bpy.types.Object],
) -> None:
    """Persist exact rest heights once so repeated exploded/assembled toggles stay exact."""
    for p_root in piston_roots:
        p_root["assembled_z"] = float(p_root.location.z)
    for r_root in rod_roots:
        r_root["assembled_z"] = float(r_root.location.z)
