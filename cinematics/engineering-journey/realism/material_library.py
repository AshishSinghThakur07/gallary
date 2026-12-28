"""Single authoritative EI-R01 PBR material factory composing noise, AO & anisotropy.

Reads canonical specs from `config/material_config.py` and exposes all 21 EI-R01
preset aliases without maintaining a duplicate competing material dictionary.
"""

from __future__ import annotations

from typing import Dict, Tuple

import bpy  # type: ignore[import-not-found]

from config.material_config import MATERIAL_SPECS, MaterialSpec, hex_to_linear_rgba
from config.realism_config import (
    ANISOTROPIC_MATERIALS,
    AO_DISTANCE_M,
    AO_MIX_STRENGTH,
    REALISM_PRESET_ALIASES,
)
from realism.normal_mapping import attach_procedural_bump
from realism.roughness_mapping import attach_roughness_map
from realism.surface_imperfections import build_imperfection_signal


def _set_input(bsdf: bpy.types.Node, names: Tuple[str, ...], value: object) -> None:
    for cand in names:
        if cand in bsdf.inputs:
            bsdf.inputs[cand].default_value = value
            return


def _attach_subtle_ao(
    nt: bpy.types.NodeTree,
    bsdf: bpy.types.Node,
    base_rgba: Tuple[float, float, float, float],
    mix_strength: float = AO_MIX_STRENGTH,
) -> None:
    """Gentle crevice AO darkening without over-multiplied black outlines."""
    if "Base Color" not in bsdf.inputs or mix_strength <= 0.0:
        return
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 8
    ao.inputs["Distance"].default_value = AO_DISTANCE_M
    ao.inputs["Color"].default_value = base_rgba

    # Blender 4.x/5.x ShaderNodeMix (RGBA) fallback to MixRGB for 3.6 LTS
    if hasattr(bpy.types, "ShaderNodeMix"):
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = mix_strength
        mix.inputs["A"].default_value = base_rgba
        nt.links.new(ao.outputs["AO"], mix.inputs["B"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        mix = nt.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = mix_strength
        mix.inputs["Color1"].default_value = base_rgba
        nt.links.new(ao.outputs["AO"], mix.inputs["Color2"])
        nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])


def build_realistic_material(
    spec: MaterialSpec,
    override_name: str | None = None,
    rebuild: bool = False,
) -> bpy.types.Material:
    mat_name = override_name or spec.name
    existing = bpy.data.materials.get(mat_name)
    if existing is not None and not rebuild:
        return existing

    mat = existing or bpy.data.materials.new(name=mat_name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    base_rgba = hex_to_linear_rgba(spec.base_hex, 1.0)
    _set_input(bsdf, ("Base Color",), base_rgba)
    _set_input(bsdf, ("Metallic",), spec.metallic)
    _set_input(bsdf, ("Roughness",), spec.roughness)
    _set_input(bsdf, ("Specular IOR Level", "Specular"), spec.specular_ior_level)
    _set_input(bsdf, ("Alpha",), spec.alpha)
    _set_input(bsdf, ("IOR",), spec.ior)
    _set_input(bsdf, ("Transmission Weight", "Transmission"), spec.transmission)
    _set_input(bsdf, ("Coat Weight", "Clearcoat"), spec.coat_weight)
    _set_input(bsdf, ("Coat Roughness", "Clearcoat Roughness"), spec.coat_roughness)
    _set_input(bsdf, ("Emission Color", "Emission"), hex_to_linear_rgba(spec.emission_hex, 1.0))
    _set_input(bsdf, ("Emission Strength",), spec.emission_strength)

    # Selective anisotropic reflections strictly on machined/brushed metals
    aniso = ANISOTROPIC_MATERIALS.get(mat_name, ANISOTROPIC_MATERIALS.get(spec.name, 0.0))
    if aniso > 0.0:
        _set_input(bsdf, ("Anisotropic",), aniso)
        _set_input(bsdf, ("Anisotropic Rotation",), 0.25)

    # Category-specific procedural grain + micro bump + roughness variation
    if spec.noise_scale > 0.0 and (spec.roughness_variation > 0.0 or spec.bump_strength > 0.0):
        pattern = (
            "circular_machining"
            if mat_name == "MAT_PolishedPiston"
            else "brushed_linear"
            if aniso > 0.0
            else "isotropic"
        )
        fac = build_imperfection_signal(nt, pattern, spec.noise_scale)
        if spec.roughness_variation > 0.0:
            attach_roughness_map(
                nt,
                bsdf,
                fac,
                spec.roughness - spec.roughness_variation,
                spec.roughness + spec.roughness_variation,
            )
        if spec.bump_strength > 0.0:
            attach_procedural_bump(nt, bsdf, fac, spec.bump_strength)

    # Gentle contact depth AO on opaque surfaces only (keeps glass & emissives crisp)
    if spec.alpha >= 1.0 and spec.transmission <= 0.0 and spec.emission_strength < 0.5:
        _attach_subtle_ao(nt, bsdf, base_rgba)

    if spec.alpha < 1.0 or spec.transmission > 0.0:
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
        if hasattr(mat, "use_screen_refraction"):
            mat.use_screen_refraction = spec.transmission > 0.0

    return mat


def build_all_realistic_materials(rebuild: bool = False) -> Dict[str, bpy.types.Material]:
    """Build all canonical materials plus EI-R01 preset aliases in one unified cache."""
    cache = {name: build_realistic_material(spec, rebuild=rebuild) for name, spec in MATERIAL_SPECS.items()}
    for alias, base_id in REALISM_PRESET_ALIASES.items():
        if alias not in cache and base_id in MATERIAL_SPECS:
            cache[alias] = build_realistic_material(MATERIAL_SPECS[base_id], override_name=alias, rebuild=rebuild)
    return cache
