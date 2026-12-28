"""Master EI-10 integration builder uniting EI-06, EI-07, EI-08 & EI-09 (Frames 1-110)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.electronics_animation import build_and_animate_electronics
from animation.engine_installation_sequence import animate_engine_installation_sequence
from animation.robotics_engine_transfer import animate_robotics_engine_transfer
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
from modules.mechanical.engine_details import build_engine_details
from modules.mechanical.engine_root import build_engine_root
from modules.mechanical.flywheel import build_flywheel
from modules.mechanical.pistons import build_pistons
from modules.mechanical_workstation import build_dev_vehicle_proxy, build_mechanical_workstation
from modules.robotics.robot_rig import build_industrial_robot
from modules.timeline import configure_timeline


def build_mechanical_master_scene(
    scene_name: str = "RRGI_EI10_MechanicalMaster",
    show_vehicle_proxy: bool = True,
) -> bpy.types.Scene:
    """Build the unified electronics -> robotics -> engine -> lift handoff sequence."""
    scene = get_or_create_project_scene(scene_name)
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
    build_mechanical_workstation(cols["00_ENVIRONMENT"], mats)
    if show_vehicle_proxy:
        build_dev_vehicle_proxy(cols["14_CONTROLS"], mats, hide_in_final_render=True)

    setup_studio_lighting(cols["13_LIGHTING"])
    setup_cameras(scene, cols["12_CAMERA"], cols["14_CONTROLS"], animate_shots=True, enable_dof=False)
    configure_timeline(scene)

    # EI-06 Electronics (1-39)
    build_and_animate_electronics(cols["01_ELECTRONICS"], mats)

    # EI-07 Industrial Robot (30-110 handoff)
    robot_rig = build_industrial_robot(cols["02_ROBOTICS"], mats)

    # EI-08 Engine + EI-09 Kinematics (40-91) + Rigid Lift Transfer (96-110)
    root_h = build_engine_root(cols["03_MECHANICAL_ENGINE"], mats)
    block_h = build_engine_block(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    enc_h = build_engine_enclosure(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    crank_root, _ = build_crankshaft(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_flywheel(crank_root, cols["03_MECHANICAL_ENGINE"], mats)
    pistons = build_pistons(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    rods = build_connecting_rods(root_h.root, cols["03_MECHANICAL_ENGINE"], mats)
    build_engine_details(block_h.block_root, crank_root, cols["03_MECHANICAL_ENGINE"], mats)

    animate_engine_installation_sequence(
        block_root=block_h.block_root,
        front_wall=block_h.front_wall,
        crank_root=crank_root,
        oil_pan=enc_h.oil_pan,
        cylinder_head=enc_h.cylinder_head,
        valve_cover=enc_h.valve_cover,
        piston_roots=pistons,
        rod_roots=rods,
    )
    animate_robotics_engine_transfer(robot_rig, root_h.root)
    return scene
