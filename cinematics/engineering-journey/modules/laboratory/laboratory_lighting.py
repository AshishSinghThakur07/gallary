"""Clean overhead scientific softbox & rim strip lighting for glass edges (EI-24)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]


def setup_laboratory_lighting(collection: bpy.types.Collection) -> bpy.types.Object:
    # Sit cleanly below FloorSlab_1 (~2.95 m) so architectural slabs cannot occlude the beaker
    data = bpy.data.lights.new(name="LGT_Lab_OverheadSoftbox", type="AREA")
    data.energy = 260.0
    data.color = (0.96, 0.98, 1.0)
    data.size = 2.4
    obj = bpy.data.objects.new("LGT_Lab_OverheadSoftbox", data)
    obj.location = (0.0, 57.5, 2.55)
    collection.objects.link(obj)

    fill_data = bpy.data.lights.new(name="LGT_Lab_FrontFill", type="AREA")
    fill_data.energy = 110.0
    fill_data.color = (1.0, 0.96, 0.90)
    fill_data.size = 1.6
    fill_obj = bpy.data.objects.new("LGT_Lab_FrontFill", fill_data)
    fill_obj.location = (0.9, 55.9, 1.75)
    from mathutils import Vector  # type: ignore[import-not-found]
    fill_obj.rotation_euler = (Vector((0.0, 57.6, 1.22)) - fill_obj.location).to_track_quat("-Z", "Y").to_euler()
    collection.objects.link(fill_obj)
    return obj
