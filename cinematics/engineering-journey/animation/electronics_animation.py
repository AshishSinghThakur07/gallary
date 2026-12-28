"""Complete Scene 01 (Frames 1-39) electronics assembly & signal activation builder."""

from __future__ import annotations

from dataclasses import dataclass

import bpy  # type: ignore[import-not-found]

from config.electronics_config import (
    ELECTRONICS_TIMING,
    PROCESSOR_SEATED_Z,
    PROCESSOR_START_Z_OFFSET,
    STATUS_INDICATORS,
    TRACE_ROUTES,
)
from config.shot_config import SCENE_ANCHORS
from modules.electronics.circuit_traces import build_copper_traces
from modules.electronics.controller import ControllerHandles, build_robot_controller_handoff
from modules.electronics.electrical_signals import SignalHandles, build_electrical_signals
from modules.electronics.electronic_components import build_electronic_components
from modules.electronics.pcb import build_pcb_board
from modules.electronics.processor import ProcessorHandles, build_processor_assembly
from modules.environment import link_exclusively
from utils.anim_compat import set_keyframe_interpolation


@dataclass
class ElectronicsAssembly:
    root: bpy.types.Object
    pcb: bpy.types.Object
    processor: ProcessorHandles
    signals: SignalHandles
    controller: ControllerHandles


def _clamp_obj_fcurves(id_data: bpy.types.ID) -> None:
    set_keyframe_interpolation(id_data, "BEZIER", "AUTO_CLAMPED")


def _set_emission_strength(mat: bpy.types.Material, value: float, frame: int) -> None:
    nt = mat.node_tree
    if nt is None:
        return
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None or "Emission Strength" not in bsdf.inputs:
        return
    sock = bsdf.inputs["Emission Strength"]
    sock.default_value = value
    sock.keyframe_insert(data_path="default_value", frame=frame)


def build_and_animate_electronics(
    collection: bpy.types.Collection,
    materials: dict[str, bpy.types.Material],
) -> ElectronicsAssembly:
    """Assemble all PCB/processor/trace/controller meshes at PCB_CENTER and keyframe frames 1-39."""
    root = bpy.data.objects.get("ELEC_Root") or bpy.data.objects.new("ELEC_Root", None)
    root.location = SCENE_ANCHORS["PCB_CENTER"]
    link_exclusively(root, collection)

    pcb = build_pcb_board(root, collection, materials)
    proc = build_processor_assembly(root, collection, materials)
    build_electronic_components(root, collection, materials)
    build_copper_traces(root, collection, materials)
    signals = build_electrical_signals(root, collection, materials)
    controller = build_robot_controller_handoff(root, collection, materials)

    # 1. Processor precision descent & socket seating (zero bounce, zero board penetration)
    f_app_s, f_app_e = ELECTRONICS_TIMING["approach"]
    f_ins_s, f_ins_e = ELECTRONICS_TIMING["install"]
    f_ret_s, f_ret_e = ELECTRONICS_TIMING["retention_close"]
    f_tool_s, f_tool_e = ELECTRONICS_TIMING["tool_retract"]
    f_hand_s, f_hand_e = ELECTRONICS_TIMING["controller_handoff"]

    z_high = PROCESSOR_SEATED_Z + PROCESSOR_START_Z_OFFSET
    z_mid = PROCESSOR_SEATED_Z + PROCESSOR_START_Z_OFFSET * 0.62

    for frame, z in ((f_app_s, z_high), (f_ins_s, z_mid), (f_ins_e, PROCESSOR_SEATED_Z)):
        proc.package_root.location.z = z
        proc.package_root.keyframe_insert(data_path="location", index=2, frame=frame)

    for frame, z in (
        (f_app_s, z_high + 0.036),
        (f_ins_s, z_mid + 0.036),
        (f_ins_e, PROCESSOR_SEATED_Z + 0.036),
        (f_tool_s, PROCESSOR_SEATED_Z + 0.036),
        (f_tool_e, PROCESSOR_SEATED_Z + 0.095),
    ):
        proc.placement_tool.location.z = z
        proc.placement_tool.keyframe_insert(data_path="location", index=2, frame=frame)

    # Hide placement tool after retract clears frame
    proc.placement_tool.hide_render = False
    proc.placement_tool.keyframe_insert(data_path="hide_render", frame=f_tool_e)
    proc.placement_tool.hide_render = True
    proc.placement_tool.keyframe_insert(data_path="hide_render", frame=f_tool_e + 1)

    # Retention latch closes flush onto socket (no rubber bounce)
    proc.retention_clamp.rotation_euler.y = -1.15
    proc.retention_clamp.keyframe_insert(data_path="rotation_euler", index=1, frame=f_ret_s)
    proc.retention_clamp.rotation_euler.y = 0.0
    proc.retention_clamp.keyframe_insert(data_path="rotation_euler", index=1, frame=f_ret_e)

    # 2. Controlled progressive signal propagation along circuit traces
    for route in TRACE_ROUTES:
        sig_obj = signals.signal_curves[route.id]
        sig_obj.data.bevel_factor_end = 0.0
        sig_obj.data.keyframe_insert(data_path="bevel_factor_end", frame=route.signal_start_frame)
        sig_obj.data.bevel_factor_end = 1.0
        sig_obj.data.keyframe_insert(data_path="bevel_factor_end", frame=route.signal_end_frame)
        _clamp_obj_fcurves(sig_obj.data)

    # 3. Smooth status LED activation (no rapid blinking)
    for led_id, _, start_f, end_f in STATUS_INDICATORS:
        led_mat = signals.indicator_objs[led_id].data.materials[0]
        _set_emission_strength(led_mat, 0.0, 1)
        _set_emission_strength(led_mat, 0.0, max(1, start_f - 1))
        _set_emission_strength(led_mat, 2.8, end_f)

    # 4. Cable harness pulse & controller housing handoff toward EI-07 (frames 30-39)
    pulse_data = controller.cable_signal_pulse.data
    pulse_data.bevel_factor_end = 0.0
    pulse_data.keyframe_insert(data_path="bevel_factor_end", frame=f_hand_s)
    pulse_data.bevel_factor_end = 1.0
    pulse_data.keyframe_insert(data_path="bevel_factor_end", frame=f_hand_e - 2)
    _clamp_obj_fcurves(pulse_data)

    bar_mat = controller.controller_status_bar.data.materials[0]
    _set_emission_strength(bar_mat, 0.0, 1)
    _set_emission_strength(bar_mat, 0.0, f_hand_e - 4)
    _set_emission_strength(bar_mat, 3.2, f_hand_e)

    _clamp_obj_fcurves(proc.package_root)
    _clamp_obj_fcurves(proc.placement_tool)
    _clamp_obj_fcurves(proc.retention_clamp)
    return ElectronicsAssembly(
        root=root,
        pcb=pcb,
        processor=proc,
        signals=signals,
        controller=controller,
    )
