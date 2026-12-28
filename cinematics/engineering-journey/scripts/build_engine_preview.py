"""EI-08 inline-4 engine geometry/clearance validator & optional 5-state DRAFT preview.

Usage (standalone without Blender):
    python cinematics/engineering-journey/scripts/build_engine_preview.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.engine_config import (
    BDC_PIN_Z,
    BLOCK_DECK_Z,
    BORE_RADIUS_M,
    CONNECTING_ROD_LEN_M,
    CRANK_PHASE_OFFSETS_RAD,
    CRANK_RADIUS_M,
    CYLINDER_COUNT,
    CYLINDER_Y_OFFSETS,
    ENGINE_CONTRACT,
    EXPLODED_TRANSFORMS,
    PISTON_RADIUS_M,
    TDC_CROWN_Z,
    TDC_PIN_Z,
)


def validate_engine_config() -> Dict[str, object]:
    errors: List[str] = []

    if CYLINDER_COUNT != 4 or len(CYLINDER_Y_OFFSETS) != 4 or len(CRANK_PHASE_OFFSETS_RAD) != 4:
        errors.append("Engine must configure exactly 4 cylinders, offsets, and crank phases.")
    if PISTON_RADIUS_M >= BORE_RADIUS_M:
        errors.append("Piston radius must be strictly smaller than bore radius.")
    if CONNECTING_ROD_LEN_M <= CRANK_RADIUS_M * 2.0:
        errors.append("Connecting rod length too short relative to crank radius (L/r <= 2.0).")
    if TDC_CROWN_Z >= BLOCK_DECK_Z:
        errors.append(f"Piston TDC crown ({TDC_CROWN_Z:.4f}) hits/exceeds block deck ({BLOCK_DECK_Z:.4f}).")
    if abs(CRANK_PHASE_OFFSETS_RAD[0] - CRANK_PHASE_OFFSETS_RAD[3]) > 1e-6:
        errors.append("Cylinders 1 and 4 must share identical phase.")
    if abs(CRANK_PHASE_OFFSETS_RAD[1] - CRANK_PHASE_OFFSETS_RAD[2]) > 1e-6:
        errors.append("Cylinders 2 and 3 must share identical phase.")
    if abs(abs(CRANK_PHASE_OFFSETS_RAD[0] - CRANK_PHASE_OFFSETS_RAD[1]) - math.pi) > 1e-6:
        errors.append("Pairs (1,4) and (2,3) must be 180 degrees out of phase.")

    return {
        "mode": "dry-run",
        "ok": len(errors) == 0,
        "cylinder_count": CYLINDER_COUNT,
        "radial_clearance_mm": round((BORE_RADIUS_M - PISTON_RADIUS_M) * 1000.0, 2),
        "rod_to_crank_ratio": round(CONNECTING_ROD_LEN_M / CRANK_RADIUS_M, 2),
        "stroke_mm": round(CRANK_RADIUS_M * 2000.0, 1),
        "tdc_pin_z_m": round(TDC_PIN_Z, 4),
        "bdc_pin_z_m": round(BDC_PIN_Z, 4),
        "deck_clearance_mm": round((BLOCK_DECK_Z - TDC_CROWN_Z) * 1000.0, 2),
        "exploded_parts_count": len(EXPLODED_TRANSFORMS),
        "contract_anchor": ENGINE_CONTRACT["primary_anchor_id"],
        "errors": errors,
    }


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else ([] if "bpy" in sys.modules else argv[1:])
    parser = argparse.ArgumentParser(description="Validate & preview EI-08 inline-4 engine.")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--render-states", action="store_true")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei08-engine.blend"),
    )
    args = parser.parse_args(script_args)

    report = validate_engine_config()
    if args.dry_run or not report["ok"]:
        print(json.dumps(report, indent=2))
        return 0 if report["ok"] else 1

    try:
        import bpy  # type: ignore[import-not-found]
    except ImportError:
        report["note"] = "bpy unavailable; ran pure-Python engine validation only."
        print(json.dumps(report, indent=2))
        return 0

    from animation.engine_exploded_view import apply_exploded_state, cache_assembled_heights
    from modules.camera import setup_cameras
    from modules.environment import (
        get_or_create_project_scene,
        setup_collections,
        setup_world_and_ground,
    )
    from modules.lighting import setup_studio_lighting
    from modules.materials import build_all_materials
    from modules.mechanical.connecting_rods import build_connecting_rods
    from modules.mechanical.crankshaft import build_crankshaft
    from modules.mechanical.cylinder_head import build_engine_enclosure
    from modules.mechanical.engine_block import build_engine_block
    from modules.mechanical.engine_cutaway import set_cutaway_state
    from modules.mechanical.engine_details import build_engine_details
    from modules.mechanical.engine_root import build_engine_root
    from modules.mechanical.flywheel import build_flywheel
    from modules.mechanical.pistons import build_pistons
    from scripts.build_scene import apply_render_profile

    scene = get_or_create_project_scene("RRGI_EI08_Engine")
    cols = setup_collections(scene)
    mats = build_all_materials()
    setup_world_and_ground(
        scene, cols["00_ENVIRONMENT"], cols["14_CONTROLS"],
        mats["MAT_IndustrialNavy"], mats["MAT_ArchitecturalIvory"], mats["MAT_SignatureOrange"],
    )
    setup_studio_lighting(cols["13_LIGHTING"])
    setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=True, enable_dof=False)

    root_h = build_engine_root(cols["03_MECHANICAL_ENGINE"], mats)
    block_h = build_engine_block(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    enc_h = build_engine_enclosure(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    crank_root, _ = build_crankshaft(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_flywheel(crank_root, cols["03_MECHANICAL_ENGINE"], mats)
    pistons = build_pistons(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    rods = build_connecting_rods(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_engine_details(block_h.block_root, crank_root, cols["03_MECHANICAL_ENGINE"], mats)
    cache_assembled_heights(pistons, rods)
    apply_render_profile(scene, "DRAFT")

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-08] Saved engine scene -> {out_blend}")

    if args.render_states:
        out_dir = PROJECT_ROOT / "previews" / "ei08-engine"
        out_dir.mkdir(parents=True, exist_ok=True)
        cam_data = bpy.data.cameras.new("CAM_EI08_Preview_Data")
        cam_data.lens = 48.0
        cam_obj = bpy.data.objects.new("CAM_EI08_Preview", cam_data)
        cols["12_CAMERA"].objects.link(cam_obj)
        from mathutils import Vector  # type: ignore[import-not-found]
        cam_obj.location = (-3.15, -2.65, 1.50)
        cam_obj.rotation_euler = (Vector((-4.20, -1.60, 1.05)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
        scene.camera = cam_obj
        part_map = {
            "ENGINE_BLOCK": block_h.block_root,
            "CRANKSHAFT_ROOT": crank_root,
            "OIL_PAN": enc_h.oil_pan,
            "CYLINDER_HEAD": enc_h.cylinder_head,
            "VALVE_COVER": enc_h.valve_cover,
        }
        scene.frame_set(50)
        for label, exploded, cutaway in (
            ("assembled", 0.0, False),
            ("exploded", 1.0, True),
            ("cutaway", 0.0, True),
        ):
            apply_exploded_state(part_map, pistons, rods, exploded)
            set_cutaway_state(block_h.front_wall, cutaway)
            out_img = out_dir / f"ei08_{label}.png"
            scene.render.filepath = str(out_img)
            bpy.ops.render.render(write_still=True)
            print(f"[EI-08] Rendered state {label} -> {out_img}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
