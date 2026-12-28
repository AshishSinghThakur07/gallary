"""Liquid impact & expanding ripple timing stub (EI-25)."""

from __future__ import annotations

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS
from modules.laboratory.ripple_geometry import evaluate_ei25_ripple_m


def sample_impact_sequence() -> dict[str, float]:
    f_imp = EXPERIMENT_TIMELINE_WINDOWS["liquid_impact"][0]
    return {
        "center_impact_m": round(evaluate_ei25_ripple_m(0.0, f_imp), 6),
        "mid_wave_m": round(evaluate_ei25_ripple_m(0.02, f_imp + 18), 6),
        "settled_m": round(evaluate_ei25_ripple_m(0.01, f_imp + 60), 6),
    }
