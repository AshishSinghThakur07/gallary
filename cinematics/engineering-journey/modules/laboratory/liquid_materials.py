"""Laboratory glass & illustrative liquid material accessors (VR-21 / VR-28).

Strictly delegates to `realism/material_library.py` — zero duplicate material definitions.
"""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def get_laboratory_optical_materials(rebuild: bool = False) -> Dict[str, bpy.types.Material]:
    """Return canonical borosilicate glass & illustrative scientific liquid materials."""
    lib = build_all_realistic_materials(rebuild=rebuild)
    return {
        "glass": lib["MAT_LaboratoryGlass"],
        "liquid": lib["MAT_ScientificLiquid"],
    }
