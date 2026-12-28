"""Deterministic restrained rising bubbles inside illustrative beaker liquid (VR-28)."""

from __future__ import annotations

import math
import random
from dataclasses import dataclass
from typing import List

from config.fluid_config import BEAKER_SPEC, BUBBLE_SPEC, DROPLET_TIMING


@dataclass(frozen=True)
class BubbleTrack:
    index: int
    base_x: float
    base_y: float
    radius_m: float
    rise_speed_m_s: float
    start_frame: float
    phase: float


def generate_bubble_tracks() -> List[BubbleTrack]:
    """Generate seeded, reproducible bubble tracks capped strictly at `max_count`."""
    rng = random.Random(int(BUBBLE_SPEC["seed"]))
    count = int(BUBBLE_SPEC["max_count"])
    r_lo, r_hi = BUBBLE_SPEC["radius_range_m"]
    v_lo, v_hi = BUBBLE_SPEC["rise_speed_m_s"]
    max_xy = float(BEAKER_SPEC["inner_radius_m"]) * 0.72
    t0 = float(DROPLET_TIMING["impact_frame"])

    tracks: List[BubbleTrack] = []
    for i in range(count):
        ang = rng.uniform(0.0, 2.0 * math.pi)
        rad = math.sqrt(rng.uniform(0.0, 1.0)) * max_xy
        tracks.append(
            BubbleTrack(
                index=i,
                base_x=round(rad * math.cos(ang), 5),
                base_y=round(rad * math.sin(ang), 5),
                radius_m=round(rng.uniform(r_lo, r_hi), 5),
                rise_speed_m_s=round(rng.uniform(v_lo, v_hi), 4),
                start_frame=round(t0 + rng.uniform(4.0, 38.0), 1),
                phase=round(rng.uniform(0.0, 2.0 * math.pi), 3),
            )
        )
    return tracks
