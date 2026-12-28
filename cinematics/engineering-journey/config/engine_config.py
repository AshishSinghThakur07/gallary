"""Authoritative dimensional configuration for the inline-4 hybrid engine (EI-08/EI-09/EI-10).

All linked geometry (block bores, pistons, connecting rods, crankshaft, flywheel,
exploded offsets, and robotic lifting lugs) derives strictly from these metric values.
Educational cinematic model — not production engine CAD.
Zero `bpy` imports so standalone Python checks run offline.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

# Core inline-4 engine specification (crankshaft oriented along +Y = vehicle forward)
CYLINDER_COUNT: int = 4
CRANKSHAFT_AXIS: str = "Y"
CYLINDER_SPACING_Y: float = 0.098
CYLINDER_Y_OFFSETS: Tuple[float, ...] = tuple(
    round((i - (CYLINDER_COUNT - 1) * 0.5) * CYLINDER_SPACING_Y, 4)
    for i in range(CYLINDER_COUNT)
)

# Bore / piston / crank-slider dimensions (meters)
BORE_RADIUS_M: float = 0.042
PISTON_RADIUS_M: float = 0.0405  # 1.5 mm visual radial clearance (no wall clipping)
PISTON_HEIGHT_M: float = 0.062
PISTON_CROWN_ABOVE_PIN_M: float = 0.032
CRANK_RADIUS_M: float = 0.042  # 84 mm stroke (square inline-4)
CONNECTING_ROD_LEN_M: float = 0.148  # exact center-to-center pin length (L/r = 3.52)

# Conventional 180-degree flat-plane inline-4 crankpin phases (1 & 4 paired, 2 & 3 paired)
CRANK_PHASE_OFFSETS_RAD: Tuple[float, ...] = (0.0, math.pi, math.pi, 0.0)

# Vertical datums inside ENGINE_ROOT local space
CRANK_CENTER_Z: float = -0.068
TDC_PIN_Z: float = CRANK_CENTER_Z + CRANK_RADIUS_M + CONNECTING_ROD_LEN_M  # +0.122 m
BDC_PIN_Z: float = CRANK_CENTER_Z - CRANK_RADIUS_M + CONNECTING_ROD_LEN_M  # +0.038 m
TDC_CROWN_Z: float = TDC_PIN_Z + PISTON_CROWN_ABOVE_PIN_M  # +0.154 m
BLOCK_DECK_Z: float = 0.162  # +8 mm combustion clearance above TDC crown

# Overall structural enclosure dimensions (meters)
BLOCK_SIZE_XYZ: Vec3 = (0.210, 0.460, 0.240)
BLOCK_CENTER_Z: float = 0.042
HEAD_SIZE_XYZ: Vec3 = (0.220, 0.464, 0.088)
VALVE_COVER_SIZE_XYZ: Vec3 = (0.190, 0.440, 0.072)
OIL_PAN_SIZE_XYZ: Vec3 = (0.205, 0.448, 0.095)
FLYWHEEL_RADIUS_M: float = 0.118
FLYWHEEL_THICKNESS_M: float = 0.024
FLYWHEEL_Y: float = -0.258

# Derived vertical assembly positions (local to ENGINE_ROOT)
HEAD_CENTER_Z: float = BLOCK_DECK_Z + HEAD_SIZE_XYZ[2] * 0.5
VALVE_COVER_CENTER_Z: float = BLOCK_DECK_Z + HEAD_SIZE_XYZ[2] + VALVE_COVER_SIZE_XYZ[2] * 0.5
OIL_PAN_CENTER_Z: float = CRANK_CENTER_Z - CRANK_RADIUS_M - OIL_PAN_SIZE_XYZ[2] * 0.5 - 0.012


@dataclass(frozen=True)
class ExplodedPartSpec:
    part_id: str
    assembled_local: Vec3
    exploded_local: Vec3
    install_direction: Vec3
    install_order: int
    attachment_ref: str


# Organized architectural exploded-view transforms along vertical & axial axes
EXPLODED_TRANSFORMS: Dict[str, ExplodedPartSpec] = {
    "ENGINE_BLOCK": ExplodedPartSpec("ENGINE_BLOCK", (0.0, 0.0, BLOCK_CENTER_Z), (0.0, 0.0, BLOCK_CENTER_Z), (0.0, 0.0, 0.0), 1, "ENGINE_ROOT"),
    "CRANKSHAFT_ROOT": ExplodedPartSpec("CRANKSHAFT_ROOT", (0.0, 0.0, CRANK_CENTER_Z), (0.0, 0.0, CRANK_CENTER_Z - 0.18), (0.0, 0.0, 1.0), 2, "ENGINE_BLOCK"),
    "OIL_PAN": ExplodedPartSpec("OIL_PAN", (0.0, 0.0, OIL_PAN_CENTER_Z), (0.0, 0.0, OIL_PAN_CENTER_Z - 0.28), (0.0, 0.0, 1.0), 3, "ENGINE_BLOCK"),
    "PISTON_ROW": ExplodedPartSpec("PISTON_ROW", (0.0, 0.0, 0.0), (0.0, 0.0, 0.26), (0.0, 0.0, -1.0), 4, "ENGINE_BLOCK"),
    "ROD_ROW": ExplodedPartSpec("ROD_ROW", (0.0, 0.0, 0.0), (0.0, 0.0, 0.14), (0.0, 0.0, -1.0), 5, "CRANKSHAFT_ROOT"),
    "CYLINDER_HEAD": ExplodedPartSpec("CYLINDER_HEAD", (0.0, 0.0, HEAD_CENTER_Z), (0.0, 0.0, HEAD_CENTER_Z + 0.26), (0.0, 0.0, -1.0), 6, "ENGINE_BLOCK"),
    "VALVE_COVER": ExplodedPartSpec("VALVE_COVER", (0.0, 0.0, VALVE_COVER_CENTER_Z), (0.0, 0.0, VALVE_COVER_CENTER_Z + 0.36), (0.0, 0.0, -1.0), 7, "CYLINDER_HEAD"),
}

# Lifting lug spacing matched to TOOL_B_ENGINE_FIXTURE (0.64 m span)
LIFT_LUG_OFFSET_X: float = 0.155
LIFT_LUG_Z: float = BLOCK_DECK_Z + 0.02

# Formal EI-05 model integration contract
ENGINE_CONTRACT: Dict[str, object] = {
    "root_object_name": "ENGINE_ROOT",
    "primary_anchor_id": "ENGINE_ASSEMBLY_CENTER",
    "focus_target_name": "CRANKSHAFT_ROOT",
    "bounding_dimensions_xyz_m": (0.48, 0.58, 0.52),
    "mechanical_animation_range": (40, 114),
    "visibility_interval": (40, 285),
    "attachment_points": {
        "lift_fixture_target": "ENGINE_LIFT_POINTS",
        "chassis_mount_target": "ENGINE_INSTALL_TARGET",
        "drivetrain_output": "FLYWHEEL",
    },
}
