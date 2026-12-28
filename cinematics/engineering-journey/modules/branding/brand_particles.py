"""Minimal warm-orange floating transition particles (EI-26, capped at 28)."""

from __future__ import annotations

import random
from typing import Dict, List

from config.brand_reveal_config import PARTICLE_REFINEMENT


def generate_brand_particle_seeds(seed: int = 2026) -> List[Dict[str, float]]:
    rng = random.Random(seed)
    count = int(PARTICLE_REFINEMENT["max_count"])
    lo, hi = PARTICLE_REFINEMENT["size_range_m"]
    return [
        {
            "x": round(rng.uniform(-0.6, 0.6), 4),
            "y": round(rng.uniform(-0.35, 0.35), 4),
            "radius": round(rng.uniform(lo, hi), 5),
            "phase": round(rng.uniform(0.0, 6.283), 3),
        }
        for _ in range(count)
    ]
