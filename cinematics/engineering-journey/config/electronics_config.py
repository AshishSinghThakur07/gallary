"""Declarative electronics layout, routing & choreography for Scene 01 (Frames 1-39).

Anchored strictly to `SCENE_ANCHORS["PCB_CENTER"]` (-8.0, -3.5, 0.85) and connected
via cable harness endpoint toward `SCENE_ANCHORS["ROBOT_BASE"]` (-2.6, -0.8, 0.0).
Illustrative engineering visualization only — not a functional circuit schematic.
Zero `bpy` imports so standalone Python validation runs offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

Vec2 = Tuple[float, float]
Vec3 = Tuple[float, float, float]

# Local dimensions relative to PCB_CENTER (board top surface at local Z = +PCB_THICKNESS / 2)
PCB_WIDTH_X: float = 0.28
PCB_DEPTH_Y: float = 0.20
PCB_THICKNESS_Z: float = 0.004
PCB_TOP_Z: float = PCB_THICKNESS_Z * 0.5
PCB_STANDOFF_HEIGHT: float = 0.018

PROCESSOR_PKG_SIZE: Vec3 = (0.058, 0.058, 0.005)
PROCESSOR_IHS_SIZE: Vec3 = (0.048, 0.048, 0.0028)
SOCKET_OUTER_SIZE: Vec3 = (0.068, 0.068, 0.0045)
PROCESSOR_START_Z_OFFSET: float = 0.042
PROCESSOR_SEATED_Z: float = PCB_TOP_Z + SOCKET_OUTER_SIZE[2] + PROCESSOR_PKG_SIZE[2] * 0.5

# Organized corner mounting holes (symmetric margins)
MOUNTING_HOLE_OFFSETS: Tuple[Vec2, ...] = (
    (-0.124, -0.084),
    (0.124, -0.084),
    (-0.124, 0.084),
    (0.124, 0.084),
)


@dataclass(frozen=True)
class ComponentPlacement:
    id: str
    kind: str  # "ic" | "cap_cyl" | "smd_bank" | "header"
    local_xy: Vec2
    size_xyz: Vec3
    rotation_z: float = 0.0


# Intentional organized PCB layout (zero random scattering)
COMPONENT_LAYOUT: Tuple[ComponentPlacement, ...] = (
    # Supporting ICs flanking the central socket
    ComponentPlacement("IC_PowerMgmt", "ic", (-0.082, 0.032), (0.024, 0.024, 0.0042)),
    ComponentPlacement("IC_MotorCtrl", "ic", (0.072, -0.038), (0.028, 0.022, 0.0045)),
    ComponentPlacement("IC_SignalMux", "ic", (-0.072, -0.044), (0.020, 0.018, 0.0038)),
    # Electrolytic filter capacitors along power rail edge (-X)
    ComponentPlacement("CAP_Filter_01", "cap_cyl", (-0.112, 0.036), (0.012, 0.012, 0.014)),
    ComponentPlacement("CAP_Filter_02", "cap_cyl", (-0.112, 0.014), (0.012, 0.012, 0.014)),
    ComponentPlacement("CAP_Filter_03", "cap_cyl", (-0.112, -0.008), (0.010, 0.010, 0.012)),
    # Neat SMD capacitor/resistor arrays flanking socket buses
    ComponentPlacement("SMD_North_A", "smd_bank", (-0.018, 0.056), (0.016, 0.006, 0.0024)),
    ComponentPlacement("SMD_North_B", "smd_bank", (0.012, 0.056), (0.016, 0.006, 0.0024)),
    ComponentPlacement("SMD_South_A", "smd_bank", (-0.020, -0.056), (0.018, 0.006, 0.0024)),
    ComponentPlacement("SMD_South_B", "smd_bank", (0.014, -0.056), (0.018, 0.006, 0.0024)),
    ComponentPlacement("SMD_East_A", "smd_bank", (0.058, 0.048), (0.016, 0.006, 0.0024)),
    # Power input header (-Y edge) & primary output header (+X/+Y edge toward ROBOT_BASE)
    ComponentPlacement("HDR_Power_In", "header", (-0.056, -0.084), (0.036, 0.010, 0.010)),
    ComponentPlacement("HDR_Robot_Out", "header", (0.122, 0.032), (0.014, 0.046, 0.012)),
)


@dataclass(frozen=True)
class TraceRoute:
    id: str
    role: str  # "primary" | "branch" | "power"
    width_m: float
    points_xy: Tuple[Vec2, ...]
    signal_start_frame: int
    signal_end_frame: int


# Clean 45/90-degree copper traces centered on the processor socket
TRACE_ROUTES: Tuple[TraceRoute, ...] = (
    TraceRoute(
        id="TRC_Primary_Signal",
        role="primary",
        width_m=0.0026,
        points_xy=((0.034, 0.004), (0.058, 0.004), (0.086, 0.032), (0.116, 0.032)),
        signal_start_frame=18,
        signal_end_frame=32,
    ),
    TraceRoute(
        id="TRC_Branch_MotorCtrl",
        role="branch",
        width_m=0.0018,
        points_xy=((0.034, -0.014), (0.052, -0.014), (0.068, -0.038), (0.098, -0.038), (0.116, 0.018)),
        signal_start_frame=21,
        signal_end_frame=33,
    ),
    TraceRoute(
        id="TRC_Branch_PowerMgmt",
        role="branch",
        width_m=0.0018,
        points_xy=((-0.034, 0.016), (-0.056, 0.016), (-0.072, 0.032), (-0.082, 0.032)),
        signal_start_frame=20,
        signal_end_frame=29,
    ),
    TraceRoute(
        id="TRC_Branch_SignalMux",
        role="branch",
        width_m=0.0018,
        points_xy=((-0.034, -0.016), (-0.050, -0.016), (-0.068, -0.044), (-0.072, -0.044)),
        signal_start_frame=22,
        signal_end_frame=30,
    ),
    TraceRoute(
        id="TRC_Power_Rail_Pos",
        role="power",
        width_m=0.0022,
        points_xy=((-0.056, -0.079), (-0.056, -0.068), (-0.112, -0.068), (-0.112, 0.036)),
        signal_start_frame=14,
        signal_end_frame=24,
    ),
)

# Restrained status indicators (smooth ramp, zero rapid flashing)
STATUS_INDICATORS: Tuple[Tuple[str, Vec2, int, int], ...] = (
    ("LED_Primary_CPU", (0.042, 0.042), 14, 22),
    ("LED_Power_Rail", (-0.094, 0.056), 16, 24),
    ("LED_Output_Link", (0.106, 0.056), 28, 36),
    ("LED_Controller_Sync", (0.118, 0.068), 31, 39),
)

# Overlapping frame choreography inside S01 (Frames 1-39 @ 30 FPS)
ELECTRONICS_TIMING: Dict[str, Tuple[int, int]] = {
    "approach": (1, 9),
    "install": (7, 16),
    "retention_close": (12, 16),
    "tool_retract": (16, 20),
    "primary_activation": (14, 24),
    "trace_propagation": (20, 33),
    "controller_handoff": (30, 39),
}

# Local offset from PCB_CENTER to the controller housing along the cable path toward ROBOT_BASE
CONTROLLER_OFFSET_LOCAL: Vec3 = (0.28, 0.14, -0.01)
CONTROLLER_SIZE: Vec3 = (0.14, 0.10, 0.072)

# Formal EI-05 model integration contract
ELECTRONICS_CONTRACT: Dict[str, object] = {
    "root_object_name": "ELEC_Root",
    "primary_anchor_id": "PCB_CENTER",
    "focus_target_name": "ELEC_Processor_IHS",
    "bounding_dimensions_xyz_m": (0.48, 0.36, 0.12),
    "mechanical_animation_range": (1, 39),
    "visibility_interval": (1, 96),
    "attachment_points": {
        "output_connector": "ELEC_Output_Connector",
        "handoff_target_anchor": "ROBOT_BASE",
        "controller_housing": "ELEC_Robot_Controller",
    },
}
