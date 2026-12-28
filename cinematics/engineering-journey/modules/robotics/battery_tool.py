"""TOOL_C_BATTERY_FIXTURE mounting assembly attached to existing robot TOOL_FLANGE (EI-15)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.battery_config import BATTERY_PACK_SIZE_XYZ
from modules.robotics.battery_fixture import build_battery_fixture_frame
from realism.geometry_refinement import apply_micro_bevel, ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def build_battery_tool(
    tool_flange: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    mats = build_all_realistic_materials()
    tool_root = bpy.data.objects.new("TOOL_C_BATTERY_FIXTURE", None)
    tool_root.parent = tool_flange
    collection.objects.link(tool_root)

    frame = build_battery_fixture_frame(tool_root, collection)
    jaw_x = BATTERY_PACK_SIZE_XYZ[0] * 0.5 + 0.03
    jaws: Dict[str, bpy.types.Object] = {"root": tool_root, "frame": frame}
    for side, sx in (("L", -jaw_x), ("R", jaw_x)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, -0.15))
        jaw = bpy.context.active_object
        jaw.name = f"ROBOT_BatteryClamp_{side}"
        jaw.scale = (0.045, 0.28, 0.16)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        jaw.data.materials.append(mats["MAT_SignatureOrange"])
        apply_micro_bevel(jaw, width_m=0.003, segments=2)
        ensure_clean_shading(jaw)
        jaw.parent = tool_root
        for col in list(jaw.users_collection):
            col.objects.unlink(jaw)
        collection.objects.link(jaw)
        jaws[f"jaw_{side}"] = jaw
    return jaws
