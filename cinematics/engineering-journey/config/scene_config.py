"""World-space, collection hierarchy, and deterministic seed configuration.

Zero Blender (`bpy`) imports so standalone Python validation can verify all
pipeline invariants without requiring a Blender runtime.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

EVENT_NAME: str = "RRGI EXHIBITION 2026"
SCENE_NAME: str = "RRGI_Engineering_Journey"
RANDOM_SEED: int = 20260401

# World unit conventions (metric meters, Z-up, ground plane at Z = 0.0)
UNIT_SYSTEM: str = "METRIC"
UNIT_SCALE_LENGTH: float = 1.0
UP_AXIS: str = "Z"
GROUND_Z: float = 0.0
VEHICLE_FORWARD_AXIS: str = "+Y"

# Canonical Blender collection names (rendered content vs controls strictly separated)
COLLECTIONS: Tuple[str, ...] = (
    "00_ENVIRONMENT",
    "01_ELECTRONICS",
    "02_ROBOTICS",
    "03_MECHANICAL_ENGINE",
    "04_VEHICLE",
    "05_SOLAR_ENERGY",
    "06_BATTERY",
    "07_INFRASTRUCTURE",
    "08_ARCHITECTURE",
    "09_STUDENT",
    "10_LABORATORY",
    "11_BRANDING",
    "12_CAMERA",
    "13_LIGHTING",
    "14_CONTROLS",
)

# Collections excluded from final renders (rig controllers & debug helpers only)
NON_RENDER_COLLECTIONS: Tuple[str, ...] = ("14_CONTROLS",)


@dataclass(frozen=True)
class ScaleAnchor:
    """Reference metric dimensions (meters) preserving cross-discipline proportions."""

    name: str
    length_m: float
    width_m: float
    height_m: float
    notes: str


SCALE_ANCHORS: Tuple[ScaleAnchor, ...] = (
    ScaleAnchor("circuit_board", 0.28, 0.20, 0.04, "Macro framed with close-up camera"),
    ScaleAnchor("robotic_arm", 1.20, 1.00, 2.10, "Industrial 6-DOF articulated arm"),
    ScaleAnchor("engine_block", 0.62, 0.48, 0.56, "Inline-4 hybrid engine cutaway"),
    ScaleAnchor("hybrid_vehicle", 4.10, 1.82, 1.46, "Consistent single car across scenes 03-08"),
    ScaleAnchor("solar_array", 3.60, 2.40, 2.20, "Unfolding dual-wing photovoltaic station"),
    ScaleAnchor("battery_pack", 0.92, 0.68, 0.24, "Removable modular traction pack"),
    ScaleAnchor("bridge_span", 22.00, 6.40, 6.80, "Cable-stayed roadway bridge over river"),
    ScaleAnchor("research_building", 18.00, 12.00, 8.50, "Institutional research & lab pavilion"),
    ScaleAnchor("student_character", 0.46, 0.30, 1.72, "Standard adult student height"),
    ScaleAnchor("beaker", 0.14, 0.14, 0.20, "Macro-framed glass vessel inside lab"),
)
