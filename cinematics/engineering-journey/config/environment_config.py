"""Spatial environment zones (A-H), studio floor geometry, lighting rig, and color management.

Continuous storytelling flow aligned strictly to `VEHICLE_FORWARD_AXIS = "+Y"`:
    Zone A (Electronics) -> Zone B (Mechanical Engine) -> Zone C (Vehicle Bay)
    Zone D (Solar/Battery) sits directly beside Zone C for robotic transfer.
    Zones C -> E (Roadway) -> F (Bridge) -> G (Research Building) -> H (Lab)
    align sequentially along +Y with zero awkward 90-degree spatial jumps.

Zero `bpy` imports so standalone Python validation can run offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple


@dataclass(frozen=True)
class EnvironmentZone:
    """Logical world-space reservation for one storytelling stage."""

    code: str
    name: str
    collection: str
    origin: Tuple[float, float, float]
    length_y: float
    width_x: float
    height_z: float
    notes: str


ENVIRONMENT_ZONES: Tuple[EnvironmentZone, ...] = (
    EnvironmentZone(
        code="ZONE_A",
        name="Electronics & Controller Bench",
        collection="01_ELECTRONICS",
        origin=(-8.0, -3.5, 0.0),
        length_y=2.2,
        width_x=2.6,
        height_z=1.2,
        notes="Macro-framed PCB, processor socket & controller module.",
    ),
    EnvironmentZone(
        code="ZONE_B",
        name="Mechanical Assembly Workstation",
        collection="03_MECHANICAL_ENGINE",
        origin=(-4.2, -1.6, 0.0),
        length_y=2.8,
        width_x=2.8,
        height_z=2.2,
        notes="Engine assembly pedestal within robotic arm reach of Zone C.",
    ),
    EnvironmentZone(
        code="ZONE_C",
        name="Hybrid Vehicle Assembly Station",
        collection="04_VEHICLE",
        origin=(0.0, 0.0, 0.0),
        length_y=6.4,
        width_x=4.4,
        height_z=2.6,
        notes="Central bay facing +Y; departure lane leads directly into Zone E.",
    ),
    EnvironmentZone(
        code="ZONE_D",
        name="Renewable Energy Charging Station",
        collection="05_SOLAR_ENERGY",
        origin=(4.6, 0.6, 0.0),
        length_y=4.8,
        width_x=3.8,
        height_z=2.8,
        notes="Dual-wing solar canopy, controller & removable battery dock beside Zone C.",
    ),
    EnvironmentZone(
        code="ZONE_E",
        name="Vehicle Departure Roadway",
        collection="07_INFRASTRUCTURE",
        origin=(0.0, 12.0, 0.0),
        length_y=16.0,
        width_x=6.4,
        height_z=1.2,
        notes="Studio floor transitions cleanly into asphalt roadway & markings.",
    ),
    EnvironmentZone(
        code="ZONE_F",
        name="Bridge & River Infrastructure",
        collection="07_INFRASTRUCTURE",
        origin=(0.0, 31.0, 0.0),
        length_y=22.0,
        width_x=14.0,
        height_z=7.2,
        notes="Cable-stayed span crossing recessed river channel.",
    ),
    EnvironmentZone(
        code="ZONE_G",
        name="Institutional Research Building",
        collection="08_ARCHITECTURE",
        origin=(0.0, 56.0, 0.0),
        length_y=14.0,
        width_x=20.0,
        height_z=8.8,
        notes="Original Warm Ivory & Deep Navy research pavilion (not a literal replica).",
    ),
    EnvironmentZone(
        code="ZONE_H",
        name="Scientific Laboratory Interior",
        collection="10_LABORATORY",
        origin=(0.0, 57.5, 0.15),
        length_y=7.0,
        width_x=9.0,
        height_z=3.8,
        notes="Clean lab bench, glass beaker, pipette & controlled lighting inside Zone G.",
    ),
)

# Studio floor foundation dimensions for the opening assembly zones (A-D)
STUDIO_FLOOR_SPEC = {
    "ground_size_m": 96.0,
    "bay_pad_width_x": 18.0,
    "bay_pad_length_y": 14.0,
    "bay_pad_height_z": 0.08,
    "bay_pad_center": (-1.0, -0.5, -0.04),
    "trim_thickness_m": 0.06,
}

# Blender color management configuration (preserves Warm Ivory, Orange, Deep Navy)
COLOR_MANAGEMENT_CONFIG = {
    "preferred_view_transform": "AgX",
    "fallback_view_transform": "Filmic",
    "preferred_look": "AgX - Medium High Contrast",
    "fallback_look": "Medium High Contrast",
    "exposure": 0.0,
    "gamma": 1.0,
    "display_device": "sRGB",
    "world_bg_linear_rgba": (0.0052, 0.0116, 0.0369, 1.0),
    "world_strength": 0.65,
}


@dataclass(frozen=True)
class LightSpec:
    name: str
    light_type: str  # AREA | SUN | POINT
    location: Tuple[float, float, float]
    target: Tuple[float, float, float]
    energy: float
    color_rgb: Tuple[float, float, float]
    size: float
    use_shadow: bool
    role: str


# Conservative 4-light cap suitable for integrated Intel UHD Graphics under Eevee
LIGHTING_RIG_SPECS: Tuple[LightSpec, ...] = (
    LightSpec(
        name="LGT_Key_Warm",
        light_type="AREA",
        location=(8.5, -7.2, 7.8),
        target=(0.0, 0.0, 1.0),
        energy=720.0,
        color_rgb=(1.0, 0.96, 0.90),
        size=4.6,
        use_shadow=True,
        role="Primary key defining crisp architectural & mechanical form.",
    ),
    LightSpec(
        name="LGT_Fill_Cool",
        light_type="AREA",
        location=(-9.2, -5.8, 5.0),
        target=(0.0, 0.0, 1.0),
        energy=250.0,
        color_rgb=(0.82, 0.89, 1.0),
        size=6.2,
        use_shadow=False,
        role="Soft fill preserving readability in dark navy & steel shadows.",
    ),
    LightSpec(
        name="LGT_Rim_Cool",
        light_type="AREA",
        location=(-5.8, 9.2, 5.4),
        target=(0.0, 0.0, 1.0),
        energy=380.0,
        color_rgb=(0.90, 0.94, 1.0),
        size=3.6,
        use_shadow=True,
        role="Separates silhouettes cleanly from Deep Navy backdrop.",
    ),
    LightSpec(
        name="LGT_Practical_Orange",
        light_type="AREA",
        location=(4.8, 1.8, 2.8),
        target=(0.8, 0.0, 0.9),
        energy=65.0,
        color_rgb=(1.0, 0.56, 0.14),
        size=1.8,
        use_shadow=False,
        role="Restrained Signature Orange practical bounce accent.",
    ),
)

MAX_LIGHTS_BUDGET: int = 6
