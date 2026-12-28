"""Reusable photovoltaic cell matrix & tempered front glazing (EI-13 / VR-21)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.solar_config import PANEL_SPEC
from realism.material_library import build_all_realistic_materials


def build_photovoltaic_cells(
    panel_name: str,
    panel_root: bpy.types.Object,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    """Create dark silicon wafer grid with fine silver busbars & protective glazing."""
    mats = build_all_realistic_materials()
    w = float(PANEL_SPEC["panel_width_x_m"]) - 0.09
    length = float(PANEL_SPEC["panel_length_y_m"]) - 0.09
    rows = int(PANEL_SPEC["cell_rows"])
    cols = int(PANEL_SPEC["cell_cols"])
    gap = float(PANEL_SPEC["cell_gap_m"])
    cw = (w - gap * (cols - 1)) / cols
    cl = (length - gap * (rows - 1)) / rows

    cells_root = bpy.data.objects.new(f"{panel_name}_Cells", None)
    cells_root.parent = panel_root
    collection.objects.link(cells_root)

    for r in range(rows):
        for c in range(cols):
            cx = -w * 0.5 + cw * 0.5 + c * (cw + gap)
            cy = -length * 0.5 + cl * 0.5 + r * (cl + gap)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.012))
            cell = bpy.context.active_object
            cell.name = f"{panel_name}_Cell_{r}_{c}"
            cell.scale = (cw, cl, 0.006)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            cell.data.materials.append(mats["MAT_SolarCell"])
            cell.parent = cells_root
            for col in list(cell.users_collection):
                col.objects.unlink(cell)
            collection.objects.link(cell)

    # Clear protective front glazing (VR-21: optical clarity, never opaque mirror)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.021))
    glass = bpy.context.active_object
    glass.name = f"{panel_name}_Glass"
    glass.scale = (w + 0.02, length + 0.02, float(PANEL_SPEC["glass_thickness_z_m"]))
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    glass.data.materials.append(mats["MAT_LaboratoryGlass"])
    glass.parent = panel_root
    for col in list(glass.users_collection):
        col.objects.unlink(glass)
    collection.objects.link(glass)
    return cells_root
