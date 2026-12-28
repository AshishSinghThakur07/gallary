"""Discreet exterior driver-assistance sensor pods & camera lens (EI-16)."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from realism.material_library import build_all_realistic_materials


def build_vehicle_sensors(body_root: bpy.types.Object, collection: bpy.types.Collection) -> Dict[str, bpy.types.Object]:
    dark = build_all_realistic_materials()["MAT_DarkSteel"]
    sensors: Dict[str, bpy.types.Object] = {}
    for name, loc in (("FrontRadar", (0.0, 2.05, 0.44)), ("WindshieldCam", (0.0, 0.72, 1.32))):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        s = bpy.context.active_object
        s.name = f"VEH_Sensor_{name}"
        s.scale = (0.12, 0.04, 0.05)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        s.data.materials.append(dark)
        s.parent = body_root
        for c in list(s.users_collection):
            c.objects.unlink(s)
        collection.objects.link(s)
        sensors[name] = s
    return sensors
