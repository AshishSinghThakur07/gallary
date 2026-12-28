"""Unified EI-22 original student character assembler."""

from __future__ import annotations

from typing import Dict

import bpy  # type: ignore[import-not-found]

from modules.character.clothing import build_clothing
from modules.character.facial_controls import attach_facial_controls
from modules.character.facial_geometry import build_facial_geometry
from modules.character.hair_geometry import build_hair_geometry
from modules.character.hand_rig import build_hand_controls
from modules.character.laboratory_protection import build_laboratory_protection
from modules.character.student_rig import create_student_armature


def build_student_character(collection: bpy.types.Collection) -> Dict[str, object]:
    root = bpy.data.objects.new("STUDENT_CHARACTER_ROOT", None)
    root.empty_display_type = "PLAIN_AXES"
    root.empty_display_size = 0.45
    collection.objects.link(root)

    rig = create_student_armature(collection)
    rig.parent = root
    head = build_facial_geometry(root, collection)
    attach_facial_controls(head)
    hair = build_hair_geometry(head, collection)
    clothing = build_clothing(root, collection)
    hands = build_hand_controls(root, collection)
    lab_ppe = build_laboratory_protection(root, head, collection)
    return {"root": root, "rig": rig, "head": head, "hair": hair, "clothing": clothing, "hands": hands, "lab_ppe": lab_ppe}
