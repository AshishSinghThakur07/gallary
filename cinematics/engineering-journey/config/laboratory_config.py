"""Authoritative scientific laboratory interior & handoff anchor config (EI-24, zero `bpy`)."""

from __future__ import annotations

from typing import Dict, Tuple

from config.fluid_config import BEAKER_SPEC
from config.shot_config import SCENE_ANCHORS

Vec3 = Tuple[float, float, float]

# All 9 required EI-24 -> EI-25/EI-26 handoff anchors aligned to EI-05
LAB_HANDOFF_ANCHORS: Dict[str, Vec3] = {
    "LABORATORY_WORKBENCH": SCENE_ANCHORS["LAB_WORKBENCH"],
    "STUDENT_LAB_STANCE": (0.0, 56.95, 0.15),
    "PIPETTE_GRIP": (0.14, 57.42, 1.38),
    "PIPETTE_TIP": (0.0, 57.60, 1.14 + 0.195),
    "BEAKER_CENTER": SCENE_ANCHORS["BEAKER_CENTER"],
    "LIQUID_SURFACE": (0.0, 57.60, 1.14 + float(BEAKER_SPEC["liquid_level_z_m"])),
    "DROPLET_IMPACT": (0.0, 57.60, 1.14 + float(BEAKER_SPEC["liquid_level_z_m"])),
    "RIPPLE_TARGET": (0.0, 57.60, 1.14 + float(BEAKER_SPEC["liquid_level_z_m"])),
    "BRANDING_TRANSITION_TARGET": SCENE_ANCHORS["BRANDING_TRANSITION_TARGET"],
}

LAB_ROOM_SPEC = {
    "width_x_m": 9.0,
    "depth_y_m": 7.0,
    "height_z_m": 3.8,
    "floor_z_m": 0.15,
    "workbench_size_xyz": (2.60, 1.00, 0.87),
}

# Provisional extended working timeline (reconciled in EI-27)
LAB_TIMELINE_WINDOWS: Dict[str, Tuple[int, int]] = {
    "building_to_lab_transition": (530, 563),
    "lab_architectural_reveal": (555, 582),
    "student_workbench_approach": (570, 600),
    "pipette_beaker_focus": (590, 615),
}
