"""Authoritative frame schedule, transform ownership & handoff config for EI-10 (Frames 1-110).

Zero `bpy` imports so standalone Python checks verify zero ownership conflicts offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

# Master milestone preview window (1..110 = 3.67s @ 30 FPS)
PREVIEW_START_FRAME: int = 1
PREVIEW_END_FRAME: int = 110
KEYFRAME_SAMPLES: Tuple[int, ...] = (1, 30, 39, 46, 62, 72, 82, 92, 96, 110)

# Coordinated timing windows (recorded centrally for EI-27 reconciliation)
SEQUENCE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "electronics_active": (1, 39),
    "robot_activation": (30, 45),
    "workstation_exploded": (40, 52),
    "crank_and_pan_align": (46, 63),
    "piston_and_rod_align": (55, 71),
    "enclosure_assembly": (64, 76),
    "cutaway_open_frame": (72, 91),
    "kinematic_demo": (72, 91),      # 1.0 exact rev (18.95 deg/frame) -> ends cleanly at 0 deg
    "enclosure_restored": (92, 96),
    "fixture_approach": (88, 96),
    "engine_lift": (96, 102),
    "engine_transfer": (102, 110),
}

# Engine state machine progression (single source of truth)
ENGINE_STATES: Tuple[Tuple[str, int, int], ...] = (
    ("EXPLODED", 40, 52),
    ("ASSEMBLING", 46, 71),
    ("ASSEMBLED", 71, 72),
    ("CUTAWAY_REVEAL", 72, 73),
    ("KINEMATIC_DEMONSTRATION", 72, 91),
    ("ENCLOSURE_RESTORED", 92, 95),
    ("LIFTING", 96, 102),
    ("TRANSFERRING", 102, 109),
    ("READY_FOR_INSTALLATION", 110, 110),
)

# Explicit transform ownership ledger (guarantees zero fighting timelines per target)
@dataclass(frozen=True)
class OwnershipSpan:
    target_object: str
    owner: str
    start_frame: int
    end_frame: int


TRANSFORM_OWNERSHIP: Tuple[OwnershipSpan, ...] = (
    OwnershipSpan("PISTON_01_04", "engine_exploded_assembly", 40, 71),
    OwnershipSpan("PISTON_01_04", "ei09_slider_crank", 72, 91),
    OwnershipSpan("ROD_01_04", "engine_exploded_assembly", 40, 71),
    OwnershipSpan("ROD_01_04", "ei09_slider_crank", 72, 91),
    OwnershipSpan("CRANKSHAFT_ROOT", "engine_exploded_assembly", 40, 63),
    OwnershipSpan("CRANKSHAFT_ROOT", "ei09_slider_crank", 72, 91),
    OwnershipSpan("ENGINE_ROOT", "workstation_support", 1, 95),
    OwnershipSpan("ENGINE_ROOT", "robot_tool_b_child_of", 96, 110),
)

# Motivated visual match-cut links across S01 -> S02 -> S03
MATCH_CUT_LINKS: Tuple[Tuple[str, str, int], ...] = (
    ("ELEC_Output_Connector", "ELEC_Robot_Controller", 30),
    ("JNT_Shoulder", "CRANKSHAFT_ROOT", 46),
    ("PISTON_01_Body", "ENGINE_BoreLiner_01", 62),
    ("TOOL_B_ENGINE_FIXTURE", "ENGINE_INSTALL_TARGET", 108),
)

# Development-only vehicle chassis proxy for EI-10 alignment (replaced in EI-11)
VEHICLE_PROXY_SPEC: Dict[str, object] = {
    "name": "DEV_PROXY_Vehicle_Chassis",
    "anchor": "VEHICLE_CHASSIS_CENTER",
    "dimensions_xyz_m": (1.82, 4.10, 0.72),
    "engine_bay_local_y": 1.15,
    "battery_bay_local_y": -0.55,
    "forward_axis": "+Y",
}

# Handoff world position above ENGINE_INSTALL_TARGET (ready for EI-11 drop-in)
ENGINE_HANDOFF_WORLD_LOC: Vec3 = (0.0, 1.15, 1.05)

# Clean industrial workstation dimensions (zero factory clutter)
WORKSTATION_SPEC: Dict[str, object] = {
    "pcb_pedestal_size": (0.44, 0.34, 0.82),
    "engine_cradle_size": (0.68, 0.72, 0.72),
}
