"""EI-07 robotics FK / reach / clearance validator & optional 7-pose DRAFT preview renderer.

Usage (standalone without Blender):
    python cinematics/engineering-journey/scripts/build_robotics_preview.py --dry-run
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

from animation.robot_poses import solve_fk_tool_tip
from config.robotics_config import (
    JOINT_LIMITS,
    MAX_ARM_REACH_M,
    PREVIEW_POSES,
    RAIL_Y,
    ROBOT_POSES,
    ROBOTICS_CONTRACT,
    TOOL_IDS,
)
from config.shot_config import SCENE_ANCHORS


def _xy_dist(a: tuple[float, float], b: tuple[float, float]) -> float:
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def validate_robotics_config() -> Dict[str, object]:
    errors: List[str] = []
    pose_tips: Dict[str, tuple[float, float, float]] = {}

    required_poses = (
        "REST",
        "ACTIVATION",
        "READY",
        "ENGINE_COMPONENT_APPROACH",
        "ENGINE_COMPONENT_GRIP",
        "ENGINE_LIFT",
        "ENGINE_TRANSFER",
        "ENGINE_INSTALL",
        "BATTERY_APPROACH",
        "BATTERY_GRIP",
        "BATTERY_LIFT",
        "BATTERY_TRANSFER",
        "BATTERY_INSTALL",
        "RETRACT",
        "FINAL_REST",
    )
    for pname in required_poses:
        if pname not in ROBOT_POSES:
            errors.append(f"Missing required pose: {pname}")

    for pname, pose in ROBOT_POSES.items():
        if pose.active_tool not in TOOL_IDS:
            errors.append(f"Pose {pname} references unknown tool: {pose.active_tool}")
        for field in (
            "base_slide_x",
            "base_yaw",
            "shoulder_pitch",
            "elbow_pitch",
            "wrist_roll",
            "wrist_pitch",
            "gripper_open",
        ):
            val = getattr(pose, field)
            lo, hi = JOINT_LIMITS[field]
            if not (lo <= val <= hi):
                errors.append(f"Pose {pname}.{field}={val} outside limits [{lo}, {hi}].")
        tip = solve_fk_tool_tip(pose)
        pose_tips[pname] = tip
        if tip[2] < 0.08:
            errors.append(f"Pose {pname} tool tip Z={tip[2]}m risks floor collision (< 0.08m).")

    # Confirm rail carriage reaches ALL key EI-05 targets cleanly within MAX_ARM_REACH_M
    reach_checks = {
        "ENGINE_ASSEMBLY_CENTER": -2.60,
        "ENGINE_INSTALL_TARGET": -1.40,
        "BATTERY_CHARGING_STATION": 1.40,
        "BATTERY_INSTALL_TARGET": 1.00,
    }
    reach_report: Dict[str, float] = {}
    for anchor_id, slide_x in reach_checks.items():
        ax, ay, _ = SCENE_ANCHORS[anchor_id]
        dist = round(_xy_dist((slide_x, RAIL_Y), (ax, ay)), 3)
        reach_report[anchor_id] = dist
        if dist > MAX_ARM_REACH_M * 0.96:
            errors.append(f"Target {anchor_id} dist={dist}m exceeds comfortable reach {MAX_ARM_REACH_M}m.")

    return {
        "mode": "dry-run",
        "ok": len(errors) == 0,
        "poses_count": len(ROBOT_POSES),
        "tools": list(TOOL_IDS),
        "max_arm_reach_m": MAX_ARM_REACH_M,
        "rail_target_distances_m": reach_report,
        "preview_poses": list(PREVIEW_POSES),
        "contract_anchor": ROBOTICS_CONTRACT["primary_anchor_id"],
        "fk_tips_sample": {k: pose_tips[k] for k in PREVIEW_POSES if k in pose_tips},
        "errors": errors,
    }


def main() -> int:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else ([] if "bpy" in sys.modules else argv[1:])
    parser = argparse.ArgumentParser(description="Validate & preview EI-07 industrial robot.")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--render-poses", action="store_true")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "ei07-robotics.blend"),
    )
    args = parser.parse_args(script_args)

    report = validate_robotics_config()
    if args.dry_run or not report["ok"]:
        print(json.dumps(report, indent=2))
        return 0 if report["ok"] else 1

    try:
        import bpy  # type: ignore[import-not-found]
    except ImportError:
        report["note"] = "bpy unavailable; ran pure-Python FK validation only."
        print(json.dumps(report, indent=2))
        return 0

    from animation.robot_motion import animate_robot_sequence, apply_pose_at_frame
    from config.robotics_config import ROBOT_POSES
    from modules.camera import setup_cameras
    from modules.environment import (
        get_or_create_project_scene,
        setup_collections,
        setup_world_and_ground,
    )
    from modules.lighting import setup_studio_lighting
    from modules.materials import build_all_materials
    from modules.robotics.robot_rig import build_industrial_robot
    from modules.timeline import configure_timeline
    from scripts.build_scene import apply_render_profile

    scene = get_or_create_project_scene("RRGI_EI07_Robotics")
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
    rig = build_industrial_robot(cols["02_ROBOTICS"], mats)
    animate_robot_sequence(rig)
    apply_render_profile(scene, "DRAFT")

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[EI-07] Saved robotics scene -> {out_blend}")

    if args.render_poses:
        out_dir = PROJECT_ROOT / "previews" / "ei07-robotics"
        out_dir.mkdir(parents=True, exist_ok=True)
        cam_data = bpy.data.cameras.new("CAM_EI07_Preview_Data")
        cam_data.lens = 36.0
        cam_obj = bpy.data.objects.new("CAM_EI07_Preview", cam_data)
        cols["12_CAMERA"].objects.link(cam_obj)
        from mathutils import Vector  # type: ignore[import-not-found]
        cam_obj.location = (-6.2, -5.8, 3.1)
        cam_obj.rotation_euler = (Vector((-2.6, -0.8, 1.35)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
        scene.camera = cam_obj
        for idx, pname in enumerate(PREVIEW_POSES, start=1):
            apply_pose_at_frame(rig, ROBOT_POSES[pname], idx)
            scene.frame_set(idx)
            out_file = out_dir / f"ei07_pose_{pname.lower()}.png"
            scene.render.filepath = str(out_file)
            bpy.ops.render.render(write_still=True)
            print(f"[EI-07] Rendered DRAFT pose {pname} -> {out_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
