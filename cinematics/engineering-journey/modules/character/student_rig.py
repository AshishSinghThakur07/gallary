"""Reusable human armature hierarchy builder (EI-22)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.character_config import ARMATURE_BONE_NAMES, HIP_Z_M


def create_student_armature(collection: bpy.types.Collection) -> bpy.types.Object:
    arm_data = bpy.data.armatures.new("CHAR_Student_ArmatureData")
    arm_obj = bpy.data.objects.new("CHAR_Student_Rig", arm_data)
    collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    edit_bones = arm_data.edit_bones
    for name in ARMATURE_BONE_NAMES:
        b = edit_bones.new(name)
        b.head = (0.0, 0.0, HIP_Z_M if name != "ROOT" else 0.0)
        b.tail = (0.0, 0.0, (HIP_Z_M + 0.15) if name != "ROOT" else 0.15)
    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj
