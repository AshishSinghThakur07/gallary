"""Unified full-journey Blender scene builder (EI-03..EI-26 + AR-05).

Assembles all engineering disciplines inside one coherent metric scene and saves
`blender/working/engineering_journey.blend`. Optionally renders representative
low-resolution DRAFT preview frames across S01-S10 plus a contact-sheet check.

Usage:
    blender --background --python-exit-code 1 --python \
      cinematics/engineering-journey/scripts/build_full_journey_scene.py -- \
      --profile DRAFT --render-key-shots
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path
from typing import Dict, List, Tuple

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import bpy  # type: ignore[import-not-found]

from config.render_config import RENDER_PROFILES
from scripts.build_scene import apply_render_profile

# Representative S01-S10 keyframe samples on the 540-frame camera/shot timeline
KEY_SHOT_FRAMES: Tuple[Tuple[str, int], ...] = (
    ("s01_pcb_activation", 8),
    ("s02_engine_cutaway", 44),
    ("s03_vehicle_chassis", 122),
    ("s04_solar_battery", 174),
    ("s05_robot_battery_transfer", 218),
    ("s06_vehicle_activation", 268),
    ("s07_bridge_crossing", 336),
    ("s08_campus_arrival", 380),
    ("s09_lab_beaker_droplet", 448),
    ("s10_brand_ripple_reveal", 505),
)


def _safe_step(label: str, fn) -> object | None:
    try:
        res = fn()
        print(f"[FULL] OK: {label}")
        return res
    except Exception as exc:
        print(f"[FULL] WARN: {label} raised {type(exc).__name__}: {exc}")
        raise


def build_full_journey_scene(profile_id: str = "DRAFT") -> bpy.types.Scene:
    from animation.automotive_sequence_master import orchestrate_automotive_sequence
    from animation.battery_assembly import animate_battery_assembly
    from animation.battery_charging import animate_battery_charging
    from animation.bridge_assembly import animate_bridge_assembly
    from animation.building_assembly import animate_building_assembly
    from animation.chassis_assembly import animate_chassis_assembly
    from animation.droplet_animation import animate_droplet_extended
    from animation.electronics_animation import build_and_animate_electronics
    from animation.engine_installation_sequence import animate_engine_installation_sequence
    from animation.robotics_engine_transfer import animate_robotics_engine_transfer
    from animation.solar_deployment import animate_solar_deployment
    from animation.wheel_assembly import animate_wheel_assembly
    from modules.architecture.architectural_details import build_architectural_details
    from modules.architecture.architectural_windows import build_architectural_windows
    from modules.architecture.building_facade import build_facade
    from modules.architecture.building_structure import build_structure
    from modules.architecture.campus_landscape import build_campus_landscape
    from modules.architecture.campus_root import create_campus_root
    from modules.architecture.entrance_gateway import build_entrance_gateway
    from modules.architecture.floor_system import build_floor_system
    from modules.architecture.pedestrian_path import build_pedestrian_path
    from modules.branding.ripple_compositor import build_and_animate_ripple_ring
    from modules.camera import setup_cameras
    from modules.character.student_character import build_student_character
    from modules.energy.battery_pack import build_battery_pack
    from modules.energy.energy_visualization import build_energy_flow_path
    from modules.energy.solar_array import build_solar_array
    from modules.environment import (
        get_or_create_project_scene,
        setup_collections,
        setup_world_and_ground,
    )
    from modules.environment.industrial_bay_dressing import build_industrial_bay_dressing
    from modules.environment.landscape_details import build_landscape_details
    from modules.environment.outdoor_lighting import setup_outdoor_sunlight
    from modules.environment.river import build_river
    from modules.environment.riverbanks import build_riverbanks
    from modules.environment.road_markings import build_road_markings
    from modules.environment.roadway import build_roadway
    from modules.environment.terrain import build_terrain
    from modules.environment.vegetation import build_vegetation
    from modules.infrastructure.bridge_barriers import build_bridge_barriers
    from modules.infrastructure.bridge_cables import build_bridge_cables
    from modules.infrastructure.bridge_deck import build_bridge_deck
    from modules.infrastructure.bridge_details import build_bridge_details
    from modules.infrastructure.bridge_foundations import build_bridge_foundations
    from modules.infrastructure.bridge_root import create_bridge_root
    from modules.infrastructure.bridge_towers import build_bridge_towers
    from modules.laboratory.beaker import build_beaker
    from modules.laboratory.droplet_geometry import build_experiment_droplet
    from modules.laboratory.glassware import build_secondary_glassware
    from modules.laboratory.laboratory_cabinets import build_laboratory_cabinets
    from modules.laboratory.laboratory_interior import build_laboratory_interior
    from modules.laboratory.laboratory_lighting import setup_laboratory_lighting
    from modules.laboratory.laboratory_root import create_laboratory_root
    from modules.laboratory.laboratory_workbench import build_laboratory_workbench
    from modules.laboratory.liquid_volume import build_liquid_volume
    from modules.laboratory.pipette import build_pipette
    from modules.laboratory.scientific_instruments import build_scientific_instruments
    from modules.lighting import setup_studio_lighting
    from modules.materials import build_all_materials
    from modules.mechanical.connecting_rods import build_connecting_rods
    from modules.mechanical.crankshaft import build_crankshaft
    from modules.mechanical.cylinder_head import build_engine_enclosure
    from modules.mechanical.engine_block import build_engine_block
    from modules.mechanical.engine_details import build_engine_details
    from modules.mechanical.engine_root import build_engine_root
    from modules.mechanical.flywheel import build_flywheel
    from modules.mechanical.pistons import build_pistons
    from modules.mechanical_workstation import build_mechanical_workstation
    from modules.robotics.robot_rig import build_industrial_robot
    from modules.timeline import configure_timeline
    from modules.vehicle.body_shell import build_complete_body_shell
    from modules.vehicle.chassis import build_rolling_chassis
    from modules.vehicle.hybrid_drivetrain import build_hybrid_drivetrain
    from modules.vehicle.steering_rig import build_steering_rig
    from modules.vehicle.suspension_rig import build_suspension_rig
    from modules.vehicle.vehicle_rig import build_vehicle_rig
    from modules.vehicle.wheel_rig import get_wheel_spin_controls
    from realism.material_library import build_all_realistic_materials

    scene = get_or_create_project_scene()
    cols = setup_collections(scene)

    # Pre-build unified materials (base + EI-R01 PBR aliases)
    mats = build_all_materials()
    real_mats = build_all_realistic_materials()
    mats.update(real_mats)

    _safe_step(
        "world_and_ground",
        lambda: setup_world_and_ground(
            scene,
            cols["00_ENVIRONMENT"],
            cols["14_CONTROLS"],
            mats["MAT_IndustrialNavy"],
            mats["MAT_ArchitecturalIvory"],
            mats["MAT_SignatureOrange"],
        ),
    )
    _safe_step("bay_dressing", lambda: build_industrial_bay_dressing(cols["00_ENVIRONMENT"]))
    _safe_step("mechanical_workstation", lambda: build_mechanical_workstation(cols["00_ENVIRONMENT"], mats))
    _safe_step("studio_lighting", lambda: setup_studio_lighting(cols["13_LIGHTING"]))
    _safe_step("outdoor_sunlight", lambda: setup_outdoor_sunlight(cols["13_LIGHTING"]))
    _safe_step("lab_lighting", lambda: setup_laboratory_lighting(cols["13_LIGHTING"]))
    _safe_step(
        "cameras",
        lambda: setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=True, enable_dof=False),
    )
    _safe_step("timeline", lambda: configure_timeline(scene))

    # EI-06 Electronics
    _safe_step("electronics", lambda: build_and_animate_electronics(cols["01_ELECTRONICS"], mats))

    # EI-07 Robotics
    robot_rig = _safe_step("robotics", lambda: build_industrial_robot(cols["02_ROBOTICS"], mats))

    # EI-08/09/10 Mechanical Engine + Transfer
    root_h = build_engine_root(cols["03_MECHANICAL_ENGINE"], mats)
    block_h = build_engine_block(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    enc_h = build_engine_enclosure(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    crank_root, _ = build_crankshaft(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_flywheel(crank_root, cols["03_MECHANICAL_ENGINE"], mats)
    pistons = build_pistons(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    rods = build_connecting_rods(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_engine_details(block_h.block_root, crank_root, cols["03_MECHANICAL_ENGINE"], mats)
    _safe_step(
        "engine_sequence",
        lambda: animate_engine_installation_sequence(
            block_root=block_h.block_root,
            front_wall=block_h.front_wall,
            crank_root=crank_root,
            oil_pan=enc_h.oil_pan,
            cylinder_head=enc_h.cylinder_head,
            valve_cover=enc_h.valve_cover,
            piston_roots=pistons,
            rod_roots=rods,
        ),
    )
    _safe_step("robot_engine_transfer", lambda: animate_robotics_engine_transfer(robot_rig, root_h.root))

    # EI-11/12/16/17 Vehicle
    vehicle_nodes: Dict[str, bpy.types.Object] = _safe_step(
        "vehicle_chassis", lambda: build_rolling_chassis(cols["04_VEHICLE"])
    )  # type: ignore[assignment]
    _safe_step("vehicle_drivetrain", lambda: build_hybrid_drivetrain(vehicle_nodes, cols["04_VEHICLE"]))
    animate_chassis_assembly(vehicle_nodes)
    # Build steering pivots BEFORE wheel-assembly keyframes and target steer controls
    # for front wheels so reparenting never double-adds mount offsets!
    steer_ctrls = build_steering_rig(vehicle_nodes, cols["04_VEHICLE"])
    wheel_anim_targets = dict(vehicle_nodes)
    for front_key, steer_obj in steer_ctrls.items():
        wheel_anim_targets[front_key] = steer_obj
    animate_wheel_assembly(wheel_anim_targets)
    body_parts = _safe_step(
        "vehicle_body", lambda: build_complete_body_shell(vehicle_nodes["BODY_ROOT"], cols["04_VEHICLE"])
    )
    rig_nodes = build_vehicle_rig(vehicle_nodes["VEHICLE_ROOT"], cols["04_VEHICLE"])
    susp_ctrl = build_suspension_rig(vehicle_nodes["BODY_ROOT"], vehicle_nodes["VEHICLE_ROOT"], cols["04_VEHICLE"])
    wheels = get_wheel_spin_controls(vehicle_nodes)
    dash_dict = body_parts.get("dashboard", {}) if isinstance(body_parts, dict) else {}
    cluster_obj = dash_dict["cluster"]
    _safe_step(
        "automotive_sequence",
        lambda: orchestrate_automotive_sequence(
            path_control=rig_nodes["path_control"],
            suspension_ctrl=susp_ctrl,
            wheels=wheels,
            steer_controls=steer_ctrls,
            body_parts=body_parts,  # type: ignore[arg-type]
            cluster_obj=cluster_obj,
        ),
    )

    # EI-13/14 Solar & Battery
    solar_parts = _safe_step("solar_array", lambda: build_solar_array(cols["05_SOLAR_ENERGY"]))
    _safe_step("solar_deployment", lambda: animate_solar_deployment(solar_parts))  # type: ignore[arg-type]
    _safe_step("energy_flow", lambda: build_energy_flow_path(cols["05_SOLAR_ENERGY"]))
    battery_parts = _safe_step("battery_pack", lambda: build_battery_pack(cols["06_BATTERY"]))
    if isinstance(battery_parts, dict):
        animate_battery_assembly(battery_parts["modules"], battery_parts["enclosure"])  # type: ignore[arg-type]
        animate_battery_charging(battery_parts["indicators"])  # type: ignore[arg-type]

    # EI-18 Outdoor Terrain, Roadway, River & Vegetation
    _safe_step("terrain", lambda: build_terrain(cols["00_ENVIRONMENT"]))
    _safe_step("roadway", lambda: build_roadway(cols["00_ENVIRONMENT"]))
    _safe_step("road_markings", lambda: build_road_markings(cols["00_ENVIRONMENT"]))
    _safe_step("river", lambda: build_river(cols["00_ENVIRONMENT"]))
    _safe_step("riverbanks", lambda: build_riverbanks(cols["00_ENVIRONMENT"]))
    _safe_step("vegetation", lambda: build_vegetation(cols["00_ENVIRONMENT"]))
    _safe_step("landscape_details", lambda: build_landscape_details(cols["00_ENVIRONMENT"]))

    # EI-19 Cable-stayed Bridge
    bridge_root = create_bridge_root(cols["07_INFRASTRUCTURE"])
    b_found = build_bridge_foundations(bridge_root, cols["07_INFRASTRUCTURE"])
    b_towers = build_bridge_towers(bridge_root, cols["07_INFRASTRUCTURE"])
    b_deck = build_bridge_deck(bridge_root, cols["07_INFRASTRUCTURE"])
    b_cables = build_bridge_cables(bridge_root, cols["07_INFRASTRUCTURE"])
    b_barriers = build_bridge_barriers(bridge_root, cols["07_INFRASTRUCTURE"])
    build_bridge_details(bridge_root, cols["07_INFRASTRUCTURE"])
    _safe_step(
        "bridge_assembly",
        lambda: animate_bridge_assembly(b_found, b_towers, b_deck, b_cables, b_barriers),
    )

    # EI-21 Institutional Campus Architecture
    campus_nodes = create_campus_root(cols["08_ARCHITECTURE"])
    c_root = campus_nodes["CAMPUS_ROOT"]
    struct = build_structure(c_root, cols["08_ARCHITECTURE"])
    slabs = build_floor_system(c_root, cols["08_ARCHITECTURE"])
    walls = build_facade(c_root, cols["08_ARCHITECTURE"])
    windows = build_architectural_windows(c_root, cols["08_ARCHITECTURE"])
    build_entrance_gateway(c_root, cols["08_ARCHITECTURE"])
    build_architectural_details(c_root, cols["08_ARCHITECTURE"])
    build_campus_landscape(c_root, cols["08_ARCHITECTURE"])
    build_pedestrian_path(c_root, cols["08_ARCHITECTURE"])
    _safe_step(
        "building_assembly",
        lambda: animate_building_assembly(struct["columns"], slabs, walls, windows),  # type: ignore[arg-type]
    )

    # EI-22 Student Character (positioned at LAB_STANCE for framing preview)
    student = _safe_step("student_character", lambda: build_student_character(cols["09_STUDENT"]))
    if isinstance(student, dict) and "root" in student:
        student["root"].location = (0.42, 56.85, 0.15)  # type: ignore[attr-defined]

    # EI-24/25 Scientific Laboratory & Fluid
    lab_nodes = create_laboratory_root(cols["10_LABORATORY"])
    lab_root = lab_nodes["LABORATORY_ROOT"]
    build_laboratory_interior(lab_root, cols["10_LABORATORY"])
    build_laboratory_workbench(lab_root, cols["10_LABORATORY"])
    build_laboratory_cabinets(lab_root, cols["10_LABORATORY"])
    build_secondary_glassware(lab_root, cols["10_LABORATORY"])
    build_scientific_instruments(lab_root, cols["10_LABORATORY"])
    build_beaker(lab_root, cols["10_LABORATORY"])
    build_pipette(lab_root, cols["10_LABORATORY"])
    build_liquid_volume(lab_root, cols["10_LABORATORY"])
    droplet = build_experiment_droplet(cols["10_LABORATORY"])
    animate_droplet_extended(droplet)

    # EI-26 Brand Reveal Ripple Ring
    _safe_step("brand_ripple_ring", lambda: build_and_animate_ripple_ring(cols["11_BRANDING"]))

    apply_render_profile(scene, profile_id)
    return scene


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    script_args = argv[argv.index("--") + 1 :] if "--" in argv else ([] if "bpy" in sys.modules else argv[1:])
    parser = argparse.ArgumentParser(description="Build unified RRGI engineering_journey.blend.")
    parser.add_argument("--profile", choices=tuple(RENDER_PROFILES.keys()), default="DRAFT")
    parser.add_argument(
        "--save",
        default=str(PROJECT_ROOT / "blender" / "working" / "engineering_journey.blend"),
    )
    parser.add_argument("--render-key-shots", action="store_true")
    parser.add_argument(
        "--out-dir",
        default=str(PROJECT_ROOT / "exports" / "previews" / "draft"),
    )
    return parser.parse_args(script_args)


def main() -> int:
    args = parse_args()
    scene = build_full_journey_scene(args.profile)

    out_blend = Path(args.save)
    out_blend.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
    print(f"[FULL] Saved unified scene -> {out_blend} (objects={len(bpy.data.objects)})")

    if args.render_key_shots:
        out_dir = Path(args.out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        for label, frame in KEY_SHOT_FRAMES:
            scene.frame_set(frame)
            out_png = out_dir / f"{label}_f{frame:04d}.png"
            scene.render.filepath = str(out_png)
            bpy.ops.render.render(write_still=True)
            print(f"[FULL] Rendered {label} (f{frame}) -> {out_png}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
