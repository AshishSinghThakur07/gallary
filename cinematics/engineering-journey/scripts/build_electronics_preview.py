"""EI-06 electronics config validator & optional 6-frame DRAFT preview renderer.

Usage (standalone without Blender):
    python cinematics/engineering-journey/scripts/build_electronics_preview.py --dry-run

Usage (inside Blender):
    blender --background --python cinematics/engineering-journey/scripts/build_electronics_preview.py -- --render-keyframes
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

from config.electronics_config import (
    COMPONENT_LAYOUT,
    ELECTRONICS_CONTRACT,
    ELECTRONICS_TIMING,
    MOUNTING_HOLE_OFFSETS,
    PCB_DEPTH_Y,
    PCB_TOP_Z,
    PCB_WIDTH_X,
    PROCESSOR_SEATED_Z,
    SOCKET_OUTER_SIZE,
    STATUS_INDICATORS,
    TRACE_ROUTES,
)

PREVIEW_FRAMES = (1, 9, 16, 24, 33, 39)


def validate_electronics_config() -> Dict[str, object]:
    errors: List[str] = []
    half_x = PCB_WIDTH_X * 0.5
    half_y = PCB_DEPTH_Y * 0.5

    if PROCESSOR_SEATED_Z <= PCB_TOP_Z + SOCKET_OUTER_SIZE[2] * 0.5:
        errors.append("PROCESSOR_SEATED_Z would penetrate PCB socket.")

    for hx, hy in MOUNTING_HOLE_OFFSETS:
        if not (abs(hx) < half_x and abs(hy) < half_y):
            errors.append(f"Mounting hole ({hx}, {hy}) outside PCB footprint.")

    for comp in COMPONENT_LAYOUT:
        cx, cy = comp.local_xy
        if abs(cx) + comp.size_xyz[0] * 0.5 > half_x or abs(cy) + comp.size_xyz[1] * 0.5 > half_y:
            errors.append(f"Component {comp.id} overhangs PCB edge.")

    for route in TRACE_ROUTES:
        if len(route.points_xy) < 2:
            errors.append(f"Trace {route.id} needs >= 2 vertices.")
        if not (1 <= route.signal_start_frame < route.signal_end_frame <= 39):
            errors.append(f"Trace {route.id} signal range outside S01 (1..39).")

    for led_id, (lx, ly), s_f, e_f in STATUS_INDICATORS:
        if not (abs(lx) < half_x and abs(ly) < half_y):
            errors.append(f"LED {led_id} outside PCB footprint.")
        if not (1 <= s_f < e_f <= 39):
            errors.append(f"LED {led_id} timing outside S01 (1..39).")

    return {
        "mode": "dry-run",
        "ok": len(errors) == 0,
        "components_count": len(COMPONENT_LAYOUT),
        "traces_count": len(TRACE_ROUTES),
        "indicators_count": len(STATUS_INDICATORS),
        "timing_phases": list(ELECTRONICS_TIMING.keys()),
        "contract_anchor": ELECTRONICS_CONTRACT["primary_anchor_id"],
        "preview_frames": list(PREVIEW_FRAMES),
        "errors": errors,
    }


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else ([] if "bpy" in sys.modules else argv[1:])
    parser = argparse.ArgumentParser(description="Build & preview EI-06 electronics sequence.")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--render-keyframes", action="store_true")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei06-electronics.blend"),
    )
    args = parser.parse_args(script_args)

    report = validate_electronics_config()
    if args.dry_run or not report["ok"]:
        print(json.dumps(report, indent=2))
        return 0 if report["ok"] else 1

    try:
        import bpy  # type: ignore[import-not-found]
    except ImportError:
        report["note"] = "bpy unavailable; ran pure-Python electronics validation only."
        print(json.dumps(report, indent=2))
        return 0

    from animation.electronics_animation import build_and_animate_electronics
    from modules.camera import setup_cameras
    from modules.environment import (
        get_or_create_project_scene,
        setup_collections,
        setup_world_and_ground,
    )
    from modules.lighting import setup_studio_lighting
    from modules.materials import build_all_materials
    from modules.timeline import configure_timeline
    from scripts.build_scene import apply_render_profile

    scene = get_or_create_project_scene("RRGI_EI06_Electronics")
    cols = setup_collections(scene)
    mats = build_all_materials()
    setup_world_and_ground(
        scene,
        cols["00_ENVIRONMENT"],
        cols["14_CONTROLS"],
        mats["MAT_IndustrialNavy"],
        mats["MAT_ArchitecturalIvory"],
        mats["MAT_SignatureOrange"],
    )
    setup_studio_lighting(cols["13_LIGHTING"])
    setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=True, enable_dof=False)
    configure_timeline(scene)
    build_and_animate_electronics(cols["01_ELECTRONICS"], mats)
    apply_render_profile(scene, "DRAFT")

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-06] Saved electronics scene -> {out_blend}")

    if args.render_keyframes:
        out_dir = PROJECT_ROOT / "previews" / "ei06-electronics"
        out_dir.mkdir(parents=True, exist_ok=True)
        for frame in PREVIEW_FRAMES:
            scene.frame_set(frame)
            out_file = out_dir / f"ei06_draft_f{frame:04d}.png"
            scene.render.filepath = str(out_file)
            bpy.ops.render.render(write_still=True)
            print(f"[EI-06] Rendered DRAFT frame {frame} -> {out_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
