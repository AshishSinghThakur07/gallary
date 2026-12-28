"""Stylized fictional clear-to-Signature-Orange diffusion curve helper (EI-25)."""

from __future__ import annotations

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS


def evaluate_color_mix_factor(extended_frame: float) -> float:
    """Smooth [0..1] stylized color progression (NOT a real chemical reaction)."""
    f0, f1 = EXPERIMENT_TIMELINE_WINDOWS["ripple_and_color_transform"]
    if extended_frame <= f0:
        return 0.0
    if extended_frame >= f1:
        return 1.0
    u = (extended_frame - f0) / max(1.0, f1 - f0)
    return u * u * (3.0 - 2.0 * u)
