"""Stylized color-mix animation coordinator for illustrative discovery (EI-25)."""

from __future__ import annotations

from config.experiment_visual_config import EXPERIMENT_TIMELINE_WINDOWS
from modules.laboratory.illustrative_color_mixing import evaluate_color_mix_factor


def sample_discovery_mix() -> dict[str, float]:
    f0, f1 = EXPERIMENT_TIMELINE_WINDOWS["ripple_and_color_transform"]
    return {
        "mix_start": round(evaluate_color_mix_factor(f0), 3),
        "mix_mid": round(evaluate_color_mix_factor((f0 + f1) * 0.5), 3),
        "mix_end": round(evaluate_color_mix_factor(f1), 3),
    }
