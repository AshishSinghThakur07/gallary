"""Ripple surface evaluator delegating directly to VR-28 `liquid_ripples.py` (EI-25)."""

from __future__ import annotations

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS
from config.fluid_config import DROPLET_TIMING
from modules.laboratory.liquid_ripples import evaluate_ripple_height_m


def evaluate_ei25_ripple_m(radius_m: float, extended_frame: float) -> float:
    """Remap extended EI-25 frame [644..710] onto VR-28 ripple evaluator."""
    shift = float(EXPERIMENT_TIMELINE_WINDOWS["liquid_impact"][0]) - float(DROPLET_TIMING["impact_frame"])
    return evaluate_ripple_height_m(radius_m, extended_frame - shift)
