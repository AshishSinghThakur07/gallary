"""EI-10 integration validator verifying zero transform-ownership conflicts & causal timing.

Usage:
    python cinematics/engineering-journey/scripts/validate_mechanical_sequence.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.mechanical_sequence_config import (
    ENGINE_HANDOFF_WORLD_LOC,
    ENGINE_STATES,
    KEYFRAME_SAMPLES,
    MATCH_CUT_LINKS,
    PREVIEW_END_FRAME,
    PREVIEW_START_FRAME,
    SEQUENCE_WINDOWS,
    TRANSFORM_OWNERSHIP,
    VEHICLE_PROXY_SPEC,
)
from config.shot_config import SCENE_ANCHORS


def validate_mechanical_sequence() -> Dict[str, object]:
    errors: List[str] = []

    # 1. Verify strictly non-overlapping transform ownership per object
    by_target: Dict[str, list] = {}
    for span in TRANSFORM_OWNERSHIP:
        by_target.setdefault(span.target_object, []).append(span)

    for target, spans in by_target.items():
        spans_sorted = sorted(spans, key=lambda s: s.start_frame)
        for i in range(len(spans_sorted) - 1):
            a, b = spans_sorted[i], spans_sorted[i + 1]
            if a.end_frame >= b.start_frame:
                errors.append(
                    f"Ownership conflict on {target}: {a.owner} ({a.start_frame}-{a.end_frame}) "
                    f"overlaps {b.owner} ({b.start_frame}-{b.end_frame})."
                )

    # 2. Verify causal ordering: signal -> robot -> assembly -> cutaway -> restore -> lift
    if SEQUENCE_WINDOWS["robot_activation"][0] < 30:
        errors.append("Robot activates before controller handoff begins (frame 30).")
    if SEQUENCE_WINDOWS["kinematic_demo"][0] <= SEQUENCE_WINDOWS["piston_and_rod_align"][1]:
        errors.append("EI-09 kinematic demo overlaps piston/rod vertical alignment.")
    if SEQUENCE_WINDOWS["enclosure_restored"][0] <= SEQUENCE_WINDOWS["kinematic_demo"][1]:
        errors.append("Enclosure restores before kinematic demo finishes.")
    if SEQUENCE_WINDOWS["engine_lift"][0] < SEQUENCE_WINDOWS["enclosure_restored"][1]:
        errors.append("Engine lifts before enclosure finishes restoring.")

    # 3. Verify demo angular step (1.0 exact rev over 19 frames -> ~18.95 deg/frame)
    d_start, d_end = SEQUENCE_WINDOWS["kinematic_demo"]
    deg_per_frame = 360.0 / float(d_end - d_start)
    if deg_per_frame > 45.0:
        errors.append(f"Kinematic demo too fast ({deg_per_frame:.1f} deg/frame).")

    # 4. Verify vehicle handoff matches ENGINE_INSTALL_TARGET XY
    ex, ey, _ = SCENE_ANCHORS["ENGINE_INSTALL_TARGET"]
    if abs(ENGINE_HANDOFF_WORLD_LOC[0] - ex) > 1e-4 or abs(ENGINE_HANDOFF_WORLD_LOC[1] - ey) > 1e-4:
        errors.append("ENGINE_HANDOFF_WORLD_LOC XY diverges from ENGINE_INSTALL_TARGET.")

    return {
        "mode": "dry-run",
        "ok": len(errors) == 0,
        "preview_range": [PREVIEW_START_FRAME, PREVIEW_END_FRAME],
        "duration_sec": round((PREVIEW_END_FRAME - PREVIEW_START_FRAME + 1) / 30.0, 2),
        "states_count": len(ENGINE_STATES),
        "ownership_spans_checked": len(TRANSFORM_OWNERSHIP),
        "match_cut_links": len(MATCH_CUT_LINKS),
        "demo_deg_per_frame": round(deg_per_frame, 2),
        "vehicle_proxy_anchor": VEHICLE_PROXY_SPEC["anchor"],
        "keyframe_samples": list(KEYFRAME_SAMPLES),
        "errors": errors,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate EI-10 mechanical integration.")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    _ = args
    report = validate_mechanical_sequence()
    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
