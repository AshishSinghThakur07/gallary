"""Coordinates exploded-to-assembled engine sequence (40-76) + EI-09 demo (72-91)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from animation.engine_demonstration import animate_engine_demonstration
from animation.engine_exploded_view import cache_assembled_heights
from config.engine_config import EXPLODED_TRANSFORMS
from config.mechanical_sequence_config import SEQUENCE_WINDOWS
from utils.anim_compat import set_keyframe_interpolation


def _insert_pair(obj: bpy.types.Object, start_loc, end_loc, f_start: int, f_end: int) -> None:
    obj.location = start_loc
    obj.keyframe_insert(data_path="location", frame=f_start)
    obj.location = end_loc
    obj.keyframe_insert(data_path="location", frame=f_end)
    set_keyframe_interpolation(obj, "BEZIER", "AUTO_CLAMPED")


def animate_engine_installation_sequence(
    block_root: bpy.types.Object,
    front_wall: bpy.types.Object,
    crank_root: bpy.types.Object,
    oil_pan: bpy.types.Object,
    cylinder_head: bpy.types.Object,
    valve_cover: bpy.types.Object,
    piston_roots: list[bpy.types.Object],
    rod_roots: list[bpy.types.Object],
) -> None:
    """Strictly separates exploded assembly (40-71) from EI-09 slider-crank demo (72-91)."""
    cache_assembled_heights(piston_roots, rod_roots)
    _ = block_root

    f_cp_s, f_cp_e = SEQUENCE_WINDOWS["crank_and_pan_align"]
    f_pr_s, f_pr_e = SEQUENCE_WINDOWS["piston_and_rod_align"]
    f_enc_s, f_enc_e = SEQUENCE_WINDOWS["enclosure_assembly"]
    f_demo_s, f_demo_e = SEQUENCE_WINDOWS["kinematic_demo"]
    f_rest_s, _ = SEQUENCE_WINDOWS["enclosure_restored"]

    # Stage B: crankshaft & oil pan rise vertically into block
    _insert_pair(
        crank_root,
        EXPLODED_TRANSFORMS["CRANKSHAFT_ROOT"].exploded_local,
        EXPLODED_TRANSFORMS["CRANKSHAFT_ROOT"].assembled_local,
        f_cp_s,
        f_cp_s + 10,
    )
    _insert_pair(
        oil_pan,
        EXPLODED_TRANSFORMS["OIL_PAN"].exploded_local,
        EXPLODED_TRANSFORMS["OIL_PAN"].assembled_local,
        f_cp_s + 8,
        f_cp_e,
    )

    # Stage C-D: pistons & connecting rods descend strictly vertically (completed at frame 71)
    p_off = EXPLODED_TRANSFORMS["PISTON_ROW"].exploded_local[2]
    r_off = EXPLODED_TRANSFORMS["ROD_ROW"].exploded_local[2]
    for p_root in piston_roots:
        z_rest = float(p_root["assembled_z"])
        _insert_pair(p_root, (0.0, p_root.location.y, z_rest + p_off), (0.0, p_root.location.y, z_rest), f_pr_s, f_pr_e - 4)
    for r_root in rod_roots:
        z_rest = float(r_root["assembled_z"])
        _insert_pair(r_root, (r_root.location.x, r_root.location.y, z_rest + r_off), (r_root.location.x, r_root.location.y, z_rest), f_pr_s + 3, f_pr_e)

    # Stage E: cylinder head & valve cover settle cleanly onto block deck
    _insert_pair(
        cylinder_head,
        EXPLODED_TRANSFORMS["CYLINDER_HEAD"].exploded_local,
        EXPLODED_TRANSFORMS["CYLINDER_HEAD"].assembled_local,
        f_enc_s,
        f_enc_s + 7,
    )
    _insert_pair(
        valve_cover,
        EXPLODED_TRANSFORMS["VALVE_COVER"].exploded_local,
        EXPLODED_TRANSFORMS["VALVE_COVER"].assembled_local,
        f_enc_s + 5,
        f_enc_e,
    )

    # Stage F-G: cutaway opens at 72, 1.0 exact rev (72-91), restores enclosure at 92
    animate_engine_demonstration(
        crank_root=crank_root,
        piston_roots=piston_roots,
        rod_roots=rod_roots,
        front_wall=front_wall,
        cutaway_open_frame=f_demo_s,
        demo_start_frame=f_demo_s,
        demo_end_frame=f_demo_e,
        cutaway_close_frame=f_rest_s,
        revolutions=1.0,
    )
