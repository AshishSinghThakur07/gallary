"""Unified material builder façade delegating to EI-R01 `realism.material_library`."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.material_config import MaterialSpec
from realism.material_library import (
    build_all_realistic_materials,
    build_realistic_material,
)


def build_material(spec: MaterialSpec, rebuild: bool = False) -> bpy.types.Material:
    return build_realistic_material(spec, rebuild=rebuild)


def build_all_materials(rebuild: bool = False) -> Dict[str, bpy.types.Material]:
    return build_all_realistic_materials(rebuild=rebuild)
