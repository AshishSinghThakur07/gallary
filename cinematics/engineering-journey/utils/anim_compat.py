"""Cross-version Blender Action F-curve compatibility helpers (3.6 LTS / 4.x / 5.x)."""

from __future__ import annotations

from typing import List


def get_action_fcurves(id_data: object) -> List[object]:
    """Return F-curves for an ID datablock across legacy and Blender 5.x layered Actions."""
    anim = getattr(id_data, "animation_data", None)
    if anim is None or getattr(anim, "action", None) is None:
        return []

    action = anim.action
    legacy = getattr(action, "fcurves", None)
    if legacy is not None:
        return list(legacy)

    slot = getattr(anim, "action_slot", None)
    if slot is None:
        return []

    try:
        from bpy_extras import anim_utils  # type: ignore[import-not-found]

        cb = anim_utils.action_get_channelbag_for_slot(action, slot)
        if cb is not None and hasattr(cb, "fcurves"):
            return list(cb.fcurves)
    except Exception:
        pass

    # Fallback: scan layered action strips/channelbags matching slot handle if available
    slot_handle = getattr(slot, "handle", None)
    found: List[object] = []
    for layer in getattr(action, "layers", ()):
        for strip in getattr(layer, "strips", ()):
            for cb in getattr(strip, "channelbags", ()):
                if slot_handle is None or getattr(cb, "slot_handle", None) == slot_handle:
                    found.extend(getattr(cb, "fcurves", ()))
    return found


def set_keyframe_interpolation(
    id_data: object,
    interpolation: str = "BEZIER",
    handle_type: str | None = "AUTO_CLAMPED",
    path_contains: str | None = None,
) -> None:
    """Apply interpolation (and optional Bezier handle type) to matching F-curves."""
    for fc in get_action_fcurves(id_data):
        if path_contains is not None and path_contains not in getattr(fc, "data_path", ""):
            continue
        for kp in fc.keyframe_points:
            kp.interpolation = interpolation
            if handle_type is not None and interpolation == "BEZIER":
                kp.handle_left_type = handle_type
                kp.handle_right_type = handle_type
