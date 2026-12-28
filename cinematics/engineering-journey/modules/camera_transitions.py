"""Motivated physical transition registry across S01-S10 (no random crossfades)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

from config.shot_config import SHOT_DEFINITIONS


@dataclass(frozen=True)
class MotivatedTransition:
    from_shot: str
    to_shot: str
    cut_frame: int
    kind: str  # "continuous" | "match_cut"
    visual_bridge: str


def get_motivated_transitions() -> Tuple[MotivatedTransition, ...]:
    """Derive transition handoffs directly from `SHOT_DEFINITIONS`."""
    transitions = []
    for idx in range(len(SHOT_DEFINITIONS) - 1):
        curr = SHOT_DEFINITIONS[idx]
        nxt = SHOT_DEFINITIONS[idx + 1]
        transitions.append(
            MotivatedTransition(
                from_shot=curr.code,
                to_shot=nxt.code,
                cut_frame=nxt.start_frame,
                kind=nxt.transition_in_kind,
                visual_bridge=curr.transition_out_note,
            )
        )
    return tuple(transitions)
