"""EI-26 ripple-to-brand progression evaluator & offline validator (zero `bpy`)."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.brand_reveal_config import (
    FORBIDDEN_EVENT_NAMES,
    HOMEPAGE_HANDOFF_SPEC,
    OFFICIAL_WORDMARK_LINES,
    PARTICLE_REFINEMENT,
    REVEAL_STAGES,
    TYPOGRAPHY_MOTION,
)
from modules.branding.brand_particles import generate_brand_particle_seeds
from modules.branding.brand_typography import get_brand_typography_manifest


def validate_brand_reveal() -> Dict[str, object]:
    exact = " ".join(OFFICIAL_WORDMARK_LINES)
    errors = []
    if exact != "RRGI EXHIBITION 2026":
        errors.append(f"Expected exact 'RRGI EXHIBITION 2026', got {exact!r}.")
    for bad in FORBIDDEN_EVENT_NAMES:
        if bad.lower() in exact.lower():
            errors.append(f"Forbidden event name detected: {bad}")
    if TYPOGRAPHY_MOTION["apply_motion_blur_to_text"] or TYPOGRAPHY_MOTION["apply_dof_to_text"]:
        errors.append("Typography must stay free of motion blur and DOF.")
    if PARTICLE_REFINEMENT["allow_sparks_or_fireworks"]:
        errors.append("Excessive sparks/fireworks disallowed in EI-26.")

    seeds = generate_brand_particle_seeds()
    return {
        "ok": len(errors) == 0,
        "exact_name": exact,
        "reveal_stages_count": len(REVEAL_STAGES),
        "particles_count": len(seeds),
        "handoff_surface_hex": HOMEPAGE_HANDOFF_SPEC["target_surface_hex"],
        "typography_manifest": get_brand_typography_manifest(),
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_brand_reveal()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
