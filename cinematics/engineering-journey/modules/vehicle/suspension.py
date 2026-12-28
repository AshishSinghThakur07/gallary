"""Helical coil spring, damper & control-arm suspension builder (EI-11)."""

from __future__ import annotations

import math
from typing import Dict

import bpy  # type: ignore[import-not-found]

from config.vehicle_config import WHEEL_GEOMETRY_SPEC, WHEEL_MOUNTS
from realism.geometry_refinement import ensure_clean_shading
from realism.material_library import build_all_realistic_materials


def _make_helical_spring(
    name: str,
    location: tuple[float, float, float],
    parent: bpy.types.Object,
    collection: bpy.types.Collection,
    mat: bpy.types.Material,
) -> bpy.types.Object:
    curve = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = float(WHEEL_GEOMETRY_SPEC["spring_wire_radius_m"])
    curve.bevel_resolution = 4
    spline = curve.splines.new("POLY")
    coils = int(WHEEL_GEOMETRY_SPEC["spring_coils"])
    pts_count = coils * 12 + 1
    spline.points.add(pts_count - 1)
    r = 0.048
    h = 0.24
    for i in range(pts_count):
        t = i / (pts_count - 1)
        ang = t * coils * 2.0 * math.pi
        spline.points[i].co = (r * math.cos(ang), r * math.sin(ang), t * h, 1.0)
    obj = bpy.data.objects.new(name, curve)
    obj.location = location
    obj.data.materials.append(mat)
    obj.parent = parent
    collection.objects.link(obj)
    return obj


def build_suspension_system(
    front_susp: bpy.types.Object,
    rear_susp: bpy.types.Object,
    collection: bpy.types.Collection,
) -> Dict[str, bpy.types.Object]:
    """Build control arms, dampers & true helical coil springs at all four corners."""
    mats = build_all_realistic_materials()
    dark_steel = mats["MAT_DarkSteel"]
    aluminum = mats["MAT_BrushedAluminum"]
    orange = mats["MAT_SignatureOrange"]

    parts: Dict[str, bpy.types.Object] = {}
    for mount in WHEEL_MOUNTS:
        parent = front_susp if mount.is_front else rear_susp
        sx = mount.side_sign
        wx, wy, wz = mount.local_pos
        suffix = mount.name.replace("WHEEL_", "")

        # Upper & lower control arms spanning subframe (+/-0.40) -> knuckle (+/-0.68)
        arm_x = sx * 0.54
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(arm_x, 0.0, -0.05))
        arm = bpy.context.active_object
        arm.name = f"VEH_ControlArm_Lower_{suffix}"
        arm.scale = (0.34, 0.06, 0.032)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        arm.data.materials.append(aluminum)
        ensure_clean_shading(arm)
        arm.parent = parent
        for col in list(arm.users_collection):
            col.objects.unlink(arm)
        collection.objects.link(arm)
        parts[f"arm_{suffix}"] = arm

        # Damper cylinder aligned above lower control arm
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.024, depth=0.34, location=(sx * 0.62, 0.0, 0.14))
        damper = bpy.context.active_object
        damper.name = f"VEH_Damper_{suffix}"
        damper.data.materials.append(dark_steel)
        ensure_clean_shading(damper)
        damper.parent = parent
        for col in list(damper.users_collection):
            col.objects.unlink(damper)
        collection.objects.link(damper)
        parts[f"damper_{suffix}"] = damper

        # Signature Orange helical coil spring wrapped around damper
        parts[f"spring_{suffix}"] = _make_helical_spring(
            f"VEH_CoilSpring_{suffix}",
            (sx * 0.62, 0.0, 0.02),
            parent,
            collection,
            orange,
        )
        # Simplified steering tie-rod link on front corners only
        if mount.is_front:
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=16, radius=0.012, depth=0.34, location=(sx * 0.52, -0.10, -0.02), rotation=(0.0, math.pi * 0.5, 0.0)
            )
            tie = bpy.context.active_object
            tie.name = f"VEH_TieRod_{suffix}"
            tie.data.materials.append(aluminum)
            tie.parent = parent
            for col in list(tie.users_collection):
                col.objects.unlink(tie)
            collection.objects.link(tie)
            parts[f"tierod_{suffix}"] = tie
        _ = (wx, wy, wz)
    return parts
