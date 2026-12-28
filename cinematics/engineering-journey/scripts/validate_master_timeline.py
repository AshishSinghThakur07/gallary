"""Offline validator for EI-27 unified master timeline & Version B preloader edit."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.master_timeline_config import (
    COMPACT_PRELOADER_BEATS,
    COMPLETE_FILM_DURATION_SEC,
    COMPLETE_FILM_FRAMES,
    COMPLETE_FILM_SEGMENTS,
    FPS,
)


def validate_master_timeline() -> Dict[str, object]:
    errors: List[str] = []
    expected_next = 1
    code_ranges = {}
    for seg in COMPLETE_FILM_SEGMENTS:
        if seg.frame_start != expected_next:
            errors.append(f"Gap/overlap before {seg.code}: expected {expected_next}, got {seg.frame_start}.")
        if seg.frame_end < seg.frame_start:
            errors.append(f"Invalid segment span on {seg.code}.")
        code_ranges[seg.code] = (seg.frame_start, seg.frame_end)
        expected_next = seg.frame_end + 1

    if expected_next - 1 != COMPLETE_FILM_FRAMES:
        errors.append(f"Version A ends at {expected_next - 1}, expected {COMPLETE_FILM_FRAMES}.")

    compact_frames = 0
    for beat in COMPACT_PRELOADER_BEATS:
        if beat.source_code not in code_ranges:
            errors.append(f"Version B beat references unknown segment {beat.source_code}.")
            continue
        lo, hi = code_ranges[beat.source_code]
        if not (lo <= beat.source_start <= beat.source_end <= hi):
            errors.append(f"Version B beat {beat.label} exceeds {beat.source_code} range [{lo}..{hi}].")
        compact_frames += beat.frame_count

    compact_sec = compact_frames / FPS
    if not (7.0 <= compact_sec <= 9.0):
        errors.append(f"Compact preloader duration {compact_sec:.2f}s outside 7-9s target.")

    return {
        "ok": len(errors) == 0,
        "version_a_segments": len(COMPLETE_FILM_SEGMENTS),
        "version_a_frames": COMPLETE_FILM_FRAMES,
        "version_a_duration_sec": COMPLETE_FILM_DURATION_SEC,
        "version_b_beats": len(COMPACT_PRELOADER_BEATS),
        "version_b_frames": compact_frames,
        "version_b_duration_sec": round(compact_sec, 2),
        "errors": errors,
    }


if __name__ == "__main__":
    res = validate_master_timeline()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
