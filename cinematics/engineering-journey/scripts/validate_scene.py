"""Pipeline invariant validator — runs BOTH inside Blender (`bpy`) and standalone Python."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.animation_config import (
    FPS,
    FRAME_END,
    FRAME_START,
    FULL_DURATION_SEC,
    FULL_TIMELINE_SEGMENTS,
    SHORT_CUT_BEATS,
    SHORT_CUT_TARGET_MAX_SEC,
    SHORT_CUT_TARGET_MIN_SEC,
)
from config.camera_config import CAMERA_SPECS, CAMERA_TARGET_NAME
from config.environment_config import (
    COLOR_MANAGEMENT_CONFIG,
    ENVIRONMENT_ZONES,
    LIGHTING_RIG_SPECS,
    MAX_LIGHTS_BUDGET,
)
from config.material_config import (
    CANONICAL_MATERIAL_IDS,
    MATERIAL_SPECS,
    VALIDATION_SWATCH_IDS,
    hex_to_linear_rgba,
)
from config.render_config import ENCODING_TARGETS, RENDER_PROFILES
from config.scene_config import (
    COLLECTIONS,
    GROUND_Z,
    NON_RENDER_COLLECTIONS,
    RANDOM_SEED,
    SCALE_ANCHORS,
    SCENE_NAME,
    UNIT_SYSTEM,
)


def validate_configs() -> Dict[str, object]:
    errors: List[str] = []

    if UNIT_SYSTEM != "METRIC" or GROUND_Z != 0.0:
        errors.append("World conventions must use METRIC units with GROUND_Z = 0.0.")
    if len(COLLECTIONS) != len(set(COLLECTIONS)):
        errors.append("Duplicate collection names detected.")
    for nr in NON_RENDER_COLLECTIONS:
        if nr not in COLLECTIONS:
            errors.append(f"Non-render collection {nr} missing from COLLECTIONS.")
    if not SCALE_ANCHORS:
        errors.append("SCALE_ANCHORS cannot be empty.")

    if FPS != 30 or FRAME_START != 1 or FRAME_END != 540 or FULL_DURATION_SEC != 18.0:
        errors.append(f"Unexpected timeline bounds: {FPS}fps {FRAME_START}..{FRAME_END}")

    expected_frame = FRAME_START
    seen_markers = set()
    for seg in FULL_TIMELINE_SEGMENTS:
        if seg.frame_start != expected_frame:
            errors.append(
                f"Timeline gap/overlap at {seg.code}: expected {expected_frame}, got {seg.frame_start}."
            )
        if seg.frame_end < seg.frame_start:
            errors.append(f"Invalid frame range in {seg.code}.")
        if seg.marker_name in seen_markers:
            errors.append(f"Duplicate marker name: {seg.marker_name}")
        seen_markers.add(seg.marker_name)
        expected_frame = seg.frame_end + 1
    if expected_frame - 1 != FRAME_END:
        errors.append(f"Timeline ends at frame {expected_frame - 1}, expected {FRAME_END}.")

    short_frames = sum(b.frame_count for b in SHORT_CUT_BEATS)
    short_sec = short_frames / FPS
    if not (SHORT_CUT_TARGET_MIN_SEC <= short_sec <= SHORT_CUT_TARGET_MAX_SEC):
        errors.append(
            f"Short cut duration {short_sec:.2f}s outside target "
            f"[{SHORT_CUT_TARGET_MIN_SEC}, {SHORT_CUT_TARGET_MAX_SEC}]s."
        )
    for beat in SHORT_CUT_BEATS:
        if beat.source_marker not in seen_markers:
            errors.append(f"Short cut beat references unknown marker: {beat.source_marker}")
        if beat.source_start < FRAME_START or beat.source_end > FRAME_END:
            errors.append(f"Short cut beat {beat.label!r} out of frame bounds.")

    for req_id in CANONICAL_MATERIAL_IDS:
        if req_id not in MATERIAL_SPECS:
            errors.append(f"Missing canonical EI-04 material: {req_id}")
    for swatch_id in VALIDATION_SWATCH_IDS:
        if swatch_id not in MATERIAL_SPECS:
            errors.append(f"Validation swatch missing from MATERIAL_SPECS: {swatch_id}")
    for mat_name, spec in MATERIAL_SPECS.items():
        if spec.name != mat_name:
            errors.append(f"Material key/name mismatch: {mat_name} != {spec.name}")
        if not (0.0 <= spec.metallic <= 1.0 and 0.0 <= spec.roughness <= 1.0):
            errors.append(f"Material {mat_name} metallic/roughness out of [0, 1].")
        try:
            hex_to_linear_rgba(spec.base_hex, spec.alpha)
            hex_to_linear_rgba(spec.emission_hex, 1.0)
        except ValueError as exc:
            errors.append(f"Material {mat_name}: {exc}")

    zone_map = {z.code: z for z in ENVIRONMENT_ZONES}
    for code in ("ZONE_A", "ZONE_B", "ZONE_C", "ZONE_D", "ZONE_E", "ZONE_F", "ZONE_G", "ZONE_H"):
        if code not in zone_map:
            errors.append(f"Missing environment zone: {code}")
        elif zone_map[code].collection not in COLLECTIONS:
            errors.append(f"Zone {code} references unknown collection {zone_map[code].collection}")
    if all(c in zone_map for c in ("ZONE_C", "ZONE_E", "ZONE_F", "ZONE_G")):
        ys = [zone_map[c].origin[1] for c in ("ZONE_C", "ZONE_E", "ZONE_F", "ZONE_G")]
        if not (ys[0] < ys[1] < ys[2] < ys[3]):
            errors.append(f"Zones C->E->F->G must progress strictly along +Y, got: {ys}")

    if len(LIGHTING_RIG_SPECS) > MAX_LIGHTS_BUDGET:
        errors.append(f"Lighting rig exceeds budget ({len(LIGHTING_RIG_SPECS)} > {MAX_LIGHTS_BUDGET}).")

    cam_names = {c.name for c in CAMERA_SPECS}
    for pid, prof in RENDER_PROFILES.items():
        if prof.camera_name not in cam_names:
            errors.append(f"Profile {pid} references unknown camera {prof.camera_name}.")
    if RENDER_PROFILES["FINAL_DESKTOP"].width != 1920 or RENDER_PROFILES["FINAL_DESKTOP"].height != 1080:
        errors.append("FINAL_DESKTOP resolution must be 1920x1080.")
    if RENDER_PROFILES["FINAL_MOBILE"].width != 1080 or RENDER_PROFILES["FINAL_MOBILE"].height != 1920:
        errors.append("FINAL_MOBILE resolution must be 1080x1920.")

    return {
        "mode": "dry-run-config",
        "ok": len(errors) == 0,
        "scene_name": SCENE_NAME,
        "random_seed": RANDOM_SEED,
        "collections_count": len(COLLECTIONS),
        "segments_count": len(FULL_TIMELINE_SEGMENTS),
        "full_frames": FRAME_END - FRAME_START + 1,
        "full_duration_sec": FULL_DURATION_SEC,
        "short_cut_frames": short_frames,
        "short_cut_duration_sec": round(short_sec, 2),
        "canonical_materials_count": len(CANONICAL_MATERIAL_IDS),
        "total_materials_count": len(MATERIAL_SPECS),
        "validation_swatches_count": len(VALIDATION_SWATCH_IDS),
        "zones_count": len(ENVIRONMENT_ZONES),
        "lights_count": len(LIGHTING_RIG_SPECS),
        "view_transform": COLOR_MANAGEMENT_CONFIG["preferred_view_transform"],
        "render_profiles": list(RENDER_PROFILES.keys()),
        "encoding_targets": [t.filename for t in ENCODING_TARGETS],
        "camera_target": CAMERA_TARGET_NAME,
        "errors": errors,
    }


def validate_blender_scene() -> Dict[str, object]:
    import bpy  # type: ignore[import-not-found]

    report = validate_configs()
    report["mode"] = "blender-scene"
    errors: List[str] = list(report["errors"])  # type: ignore[arg-type]

    scene = bpy.data.scenes.get(SCENE_NAME)
    if scene is None:
        errors.append(f"Scene {SCENE_NAME!r} not found.")
    else:
        for col_name in COLLECTIONS:
            if col_name not in bpy.data.collections:
                errors.append(f"Missing collection: {col_name}")
        for mat_id in CANONICAL_MATERIAL_IDS:
            if mat_id not in bpy.data.materials:
                errors.append(f"Missing Blender material: {mat_id}")
        if scene.render.fps != FPS or scene.frame_start != FRAME_START or scene.frame_end != FRAME_END:
            errors.append("Scene FPS or frame range does not match animation_config.py.")
        marker_names = {m.name for m in scene.timeline_markers}
        for seg in FULL_TIMELINE_SEGMENTS:
            if seg.marker_name not in marker_names:
                errors.append(f"Missing timeline marker: {seg.marker_name}")
        for cam in CAMERA_SPECS:
            if cam.name not in bpy.data.objects:
                errors.append(f"Missing camera object: {cam.name}")

    report["errors"] = errors
    report["ok"] = len(errors) == 0
    return report


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else argv[1:]
    parser = argparse.ArgumentParser(description="Validate EI-03/EI-04 cinematic pipeline.")
    parser.add_argument("--dry-run-config", action="store_true")
    parser.add_argument("--write-report", default=None, help="Optional JSON report path.")
    args = parser.parse_args(script_args)

    if args.dry_run_config:
        report = validate_configs()
    else:
        try:
            import bpy  # noqa: F401  # type: ignore[import-not-found]
        except ImportError:
            report = validate_configs()
            report["note"] = "bpy unavailable; ran config-only validation."
        else:
            report = validate_blender_scene()

    if args.write_report:
        out_path = Path(args.write_report)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(json.dumps(report, indent=2))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
