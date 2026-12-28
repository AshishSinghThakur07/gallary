"""Master PBR material library for the RRGI EXHIBITION 2026 Engineering Journey.

Primary identity hex values extracted directly from `src/styles/tokens.css`:
    - Deep Navy        : #101B35 (--palette-navy)
    - Navy Elevated    : #1A2847 (--palette-navy-elevated)
    - Navy Muted       : #243354 (--palette-navy-muted)
    - Warm Ivory       : #F7F4EC (--palette-ivory)
    - Subtle Ivory     : #EFEAE0 (--palette-ivory-subtle)
    - Signature Orange : #FF8500 (--palette-orange)
    - Editorial Red    : #C93632 (--palette-red)
    - Technical Gray   : #B8BDC5 (--border-technical-arch)
    - Slate            : #68717D (--palette-slate)

Zero `bpy` imports so standalone Python validation can run offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple


def hex_to_linear_rgba(hex_color: str, alpha: float = 1.0) -> Tuple[float, float, float, float]:
    """Convert an sRGB hex color (`#RRGGBB`) to Blender linear RGBA."""
    clean = hex_color.lstrip("#")
    if len(clean) != 6:
        raise ValueError(f"Expected 6-digit hex color, got: {hex_color!r}")
    channels = []
    for i in (0, 2, 4):
        srgb = int(clean[i : i + 2], 16) / 255.0
        linear = srgb / 12.92 if srgb <= 0.04045 else ((srgb + 0.055) / 1.055) ** 2.4
        channels.append(round(linear, 6))
    return (channels[0], channels[1], channels[2], alpha)


@dataclass(frozen=True)
class MaterialSpec:
    """Declarative procedural PBR specification for Eevee / Principled BSDF."""

    name: str
    category: str
    base_hex: str
    metallic: float = 0.0
    roughness: float = 0.5
    specular_ior_level: float = 0.5
    alpha: float = 1.0
    transmission: float = 0.0
    ior: float = 1.45
    coat_weight: float = 0.0
    coat_roughness: float = 0.1
    emission_hex: str = "#000000"
    emission_strength: float = 0.0
    noise_scale: float = 0.0
    roughness_variation: float = 0.0
    bump_strength: float = 0.0
    description: str = ""


# Exact 18 canonical EI-04 identifiers required by the master specification
CANONICAL_MATERIAL_IDS: Tuple[str, ...] = (
    "MAT_ArchitecturalIvory",
    "MAT_IndustrialNavy",
    "MAT_SignatureOrange",
    "MAT_BrushedAluminum",
    "MAT_DarkSteel",
    "MAT_MachinedMetal",
    "MAT_BlackRubber",
    "MAT_AutomotivePaint",
    "MAT_AutomotiveGlass",
    "MAT_CopperConductor",
    "MAT_CircuitBoard",
    "MAT_SolarCell",
    "MAT_BatteryHousing",
    "MAT_Concrete",
    "MAT_RoadAsphalt",
    "MAT_LaboratoryGlass",
    "MAT_ScientificLiquid",
    "MAT_StatusIndicator",
)

MATERIAL_SPECS: Dict[str, MaterialSpec] = {
    "MAT_ArchitecturalIvory": MaterialSpec(
        name="MAT_ArchitecturalIvory",
        category="architecture",
        base_hex="#F7F4EC",
        metallic=0.02,
        roughness=0.78,
        specular_ior_level=0.42,
        noise_scale=18.0,
        roughness_variation=0.05,
        bump_strength=0.015,
        description="Warm Ivory matte architectural wall, plinth trim, and lab interior.",
    ),
    "MAT_IndustrialNavy": MaterialSpec(
        name="MAT_IndustrialNavy",
        category="identity",
        base_hex="#101B35",
        metallic=0.08,
        roughness=0.72,
        specular_ior_level=0.45,
        noise_scale=12.0,
        roughness_variation=0.06,
        bump_strength=0.02,
        description="Deep Navy studio environment, mounting bases, and structural contrast.",
    ),
    "MAT_SignatureOrange": MaterialSpec(
        name="MAT_SignatureOrange",
        category="robotics",
        base_hex="#FF8500",
        metallic=0.10,
        roughness=0.36,
        specular_ior_level=0.55,
        coat_weight=0.28,
        coat_roughness=0.18,
        emission_hex="#FF8500",
        emission_strength=0.06,
        description="Recurring industrial robotic arm housing and precision brand accents.",
    ),
    "MAT_BrushedAluminum": MaterialSpec(
        name="MAT_BrushedAluminum",
        category="mechanical",
        base_hex="#C4C9D0",
        metallic=0.94,
        roughness=0.28,
        specular_ior_level=0.52,
        noise_scale=64.0,
        roughness_variation=0.07,
        bump_strength=0.025,
        description="Pistons, hydraulic connectors, wheel hubs, and clean mechanical trim.",
    ),
    "MAT_DarkSteel": MaterialSpec(
        name="MAT_DarkSteel",
        category="mechanical",
        base_hex="#243354",
        metallic=0.78,
        roughness=0.40,
        specular_ior_level=0.50,
        noise_scale=28.0,
        roughness_variation=0.06,
        bump_strength=0.02,
        description="Robotic joints, engine mounts, chassis beams, and bridge steelwork.",
    ),
    "MAT_MachinedMetal": MaterialSpec(
        name="MAT_MachinedMetal",
        category="mechanical",
        base_hex="#8D96A3",
        metallic=0.92,
        roughness=0.24,
        specular_ior_level=0.56,
        noise_scale=85.0,
        roughness_variation=0.05,
        bump_strength=0.02,
        description="Crankshaft journals, gear teeth, connecting rods, and milled engine block.",
    ),
    "MAT_BlackRubber": MaterialSpec(
        name="MAT_BlackRubber",
        category="automotive",
        base_hex="#181C23",
        metallic=0.0,
        roughness=0.86,
        specular_ior_level=0.30,
        noise_scale=42.0,
        roughness_variation=0.06,
        bump_strength=0.03,
        description="Tires, suspension bushings, gripper contact pads, and cable jacketing.",
    ),
    "MAT_AutomotivePaint": MaterialSpec(
        name="MAT_AutomotivePaint",
        category="automotive",
        base_hex="#F4F0E6",
        metallic=0.14,
        roughness=0.24,
        specular_ior_level=0.55,
        coat_weight=0.85,
        coat_roughness=0.06,
        description="Pearl-warm-ivory hybrid vehicle body with smooth restrained clearcoat.",
    ),
    "MAT_AutomotiveGlass": MaterialSpec(
        name="MAT_AutomotiveGlass",
        category="automotive",
        base_hex="#182236",
        metallic=0.12,
        roughness=0.06,
        specular_ior_level=0.68,
        alpha=0.72,
        transmission=0.45,
        ior=1.52,
        coat_weight=0.90,
        coat_roughness=0.03,
        description="Dark panoramic vehicle glass keeping silhouettes legible under Eevee.",
    ),
    "MAT_CopperConductor": MaterialSpec(
        name="MAT_CopperConductor",
        category="electronics",
        base_hex="#C87D4B",
        metallic=0.96,
        roughness=0.25,
        specular_ior_level=0.55,
        description="PCB copper traces, windings, busbars, and contact pins.",
    ),
    "MAT_CircuitBoard": MaterialSpec(
        name="MAT_CircuitBoard",
        category="electronics",
        base_hex="#12283C",
        metallic=0.14,
        roughness=0.50,
        specular_ior_level=0.45,
        noise_scale=36.0,
        roughness_variation=0.04,
        bump_strength=0.015,
        description="Dark technical solder-mask PCB substrate for high-contrast traces.",
    ),
    "MAT_SolarCell": MaterialSpec(
        name="MAT_SolarCell",
        category="energy",
        base_hex="#162C5B",
        metallic=0.58,
        roughness=0.18,
        specular_ior_level=0.60,
        coat_weight=0.65,
        coat_roughness=0.08,
        description="Restrained dark photovoltaic blue cells beneath clean tempered glazing.",
    ),
    "MAT_BatteryHousing": MaterialSpec(
        name="MAT_BatteryHousing",
        category="energy",
        base_hex="#2D3440",
        metallic=0.46,
        roughness=0.48,
        specular_ior_level=0.48,
        noise_scale=30.0,
        roughness_variation=0.05,
        bump_strength=0.02,
        description="Industrial graphite traction-pack enclosure with machined lid seams.",
    ),
    "MAT_Concrete": MaterialSpec(
        name="MAT_Concrete",
        category="civil",
        base_hex="#B8BDC5",
        metallic=0.0,
        roughness=0.84,
        specular_ior_level=0.35,
        noise_scale=16.0,
        roughness_variation=0.09,
        bump_strength=0.035,
        description="Bridge piers, foundations, and structural abutments.",
    ),
    "MAT_RoadAsphalt": MaterialSpec(
        name="MAT_RoadAsphalt",
        category="civil",
        base_hex="#252A33",
        metallic=0.0,
        roughness=0.88,
        specular_ior_level=0.28,
        noise_scale=48.0,
        roughness_variation=0.10,
        bump_strength=0.045,
        description="Fine-aggregate roadway surface separating cleanly from ivory barriers.",
    ),
    "MAT_LaboratoryGlass": MaterialSpec(
        name="MAT_LaboratoryGlass",
        category="lab",
        base_hex="#EAF1F6",
        metallic=0.0,
        roughness=0.04,
        specular_ior_level=0.70,
        alpha=0.26,
        transmission=0.88,
        ior=1.50,
        coat_weight=0.80,
        coat_roughness=0.02,
        description="Borosilicate beaker & pipette glass with crisp rim highlights.",
    ),
    "MAT_ScientificLiquid": MaterialSpec(
        name="MAT_ScientificLiquid",
        category="lab",
        base_hex="#FF8500",
        metallic=0.0,
        roughness=0.06,
        specular_ior_level=0.58,
        alpha=0.82,
        transmission=0.58,
        ior=1.34,
        emission_hex="#FF8500",
        emission_strength=0.45,
        description="Stylized illustrative amber liquid transitioning smoothly in S09.",
    ),
    "MAT_StatusIndicator": MaterialSpec(
        name="MAT_StatusIndicator",
        category="electronics",
        base_hex="#FF8500",
        metallic=0.0,
        roughness=0.20,
        specular_ior_level=0.50,
        emission_hex="#FF8500",
        emission_strength=2.8,
        description="Restrained orange signal traces, charge bars, and robotic status LEDs.",
    ),
    "MAT_RoadMarking": MaterialSpec(
        name="MAT_RoadMarking",
        category="civil",
        base_hex="#EFEAE0",
        metallic=0.0,
        roughness=0.68,
        specular_ior_level=0.35,
        description="Subtle warm-ivory lane stripes and bridge deck guidance lines.",
    ),
    "MAT_RiverWater": MaterialSpec(
        name="MAT_RiverWater",
        category="civil",
        base_hex="#182B4C",
        metallic=0.10,
        roughness=0.12,
        specular_ior_level=0.65,
        alpha=0.88,
        ior=1.33,
        noise_scale=9.0,
        bump_strength=0.04,
        description="Stylized calm deep-blue river beneath the bridge span.",
    ),
    "MAT_TerrainBase": MaterialSpec(
        name="MAT_TerrainBase",
        category="civil",
        base_hex="#343F4B",
        metallic=0.0,
        roughness=0.92,
        specular_ior_level=0.25,
        noise_scale=6.0,
        roughness_variation=0.08,
        bump_strength=0.04,
        description="Muted slate architectural terrain contour base.",
    ),
    "MAT_VegetationSubtle": MaterialSpec(
        name="MAT_VegetationSubtle",
        category="civil",
        base_hex="#3A5043",
        metallic=0.0,
        roughness=0.86,
        specular_ior_level=0.28,
        description="Restrained desaturated architectural-model foliage accent.",
    ),
    "MAT_EditorialRedAccent": MaterialSpec(
        name="MAT_EditorialRedAccent",
        category="identity",
        base_hex="#C93632",
        metallic=0.08,
        roughness=0.42,
        specular_ior_level=0.50,
        description="Sparingly used Editorial Red accent (emergency stop / caliper cue).",
    ),
}

VALIDATION_SWATCH_IDS: Tuple[str, ...] = (
    "MAT_AutomotivePaint",
    "MAT_SignatureOrange",
    "MAT_BrushedAluminum",
    "MAT_MachinedMetal",
    "MAT_BlackRubber",
    "MAT_LaboratoryGlass",
    "MAT_SolarCell",
    "MAT_ArchitecturalIvory",
    "MAT_Concrete",
)
