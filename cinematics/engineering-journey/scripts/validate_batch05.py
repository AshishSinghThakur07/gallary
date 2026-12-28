"""Pure-Python offline validator for Batch 05 (EI-21 through EI-25, zero `bpy`)."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from animation.laboratory_discovery import sample_discovery_mix
from animation.liquid_impact import sample_impact_sequence
from config.architecture_config import CAMPUS_ANCHORS, IS_LITERAL_CAMPUS_REPLICA
from config.character_config import ARMATURE_BONE_NAMES, IS_ORIGINAL_FICTIONAL_CHARACTER, POSE_LIBRARY_NAMES
from config.experiment_visual_config import (
    EXTENDED_EI26_HANDOFF,
    FOCUS_PROGRESSION_EI25,
    IS_ILLUSTRATIVE_FICTIONAL_EXPERIMENT,
    PROVISIONAL_EXTENDED_DURATION_FRAMES,
)
from config.laboratory_config import LAB_HANDOFF_ANCHORS
from modules.laboratory.bubble_system import generate_bubble_tracks
from utils.character_contact_validation import validate_character_contacts


def validate_batch05() -> Dict[str, object]:
    errors: List[str] = []
    if IS_LITERAL_CAMPUS_REPLICA:
        errors.append("EI-21 must not claim invented building is a literal campus replica.")
    if not IS_ORIGINAL_FICTIONAL_CHARACTER:
        errors.append("EI-22 must stay an original fictional character.")
    if not IS_ILLUSTRATIVE_FICTIONAL_EXPERIMENT:
        errors.append("EI-25 must stay an illustrative fictional experiment.")
    if len(CAMPUS_ANCHORS) != 10:
        errors.append("EI-21 expected 10 campus anchors.")
    if len(ARMATURE_BONE_NAMES) != 23 or len(POSE_LIBRARY_NAMES) != 12:
        errors.append("EI-22 armature or pose library mismatch.")
    for anchor in FOCUS_PROGRESSION_EI25:
        if anchor not in LAB_HANDOFF_ANCHORS:
            errors.append(f"EI-25 focus anchor {anchor} missing from LAB_HANDOFF_ANCHORS.")
    if EXTENDED_EI26_HANDOFF["official_event_name"] != "RRGI EXHIBITION 2026":
        errors.append("EI-26 handoff event name mismatch.")

    char_res = validate_character_contacts()
    if not char_res["ok"]:
        errors.extend(char_res["errors"])

    impact = sample_impact_sequence()
    mix = sample_discovery_mix()
    bubbles = generate_bubble_tracks()
    if mix["mix_start"] != 0.0 or mix["mix_end"] != 1.0:
        errors.append("EI-25 color mix must span [0.0..1.0].")

    return {
        "ok": len(errors) == 0,
        "campus_anchors_count": len(CAMPUS_ANCHORS),
        "armature_bones_count": len(ARMATURE_BONE_NAMES),
        "pose_library_count": len(POSE_LIBRARY_NAMES),
        "lab_handoff_anchors_count": len(LAB_HANDOFF_ANCHORS),
        "bubble_tracks_count": len(bubbles),
        "impact_sample": impact,
        "color_mix_sample": mix,
        "extended_duration_frames": PROVISIONAL_EXTENDED_DURATION_FRAMES,
        "extended_duration_sec": PROVISIONAL_EXTENDED_DURATION_FRAMES / 30.0,
        "handoff_frame": EXTENDED_EI26_HANDOFF["ready_frame"],
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_batch05()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
