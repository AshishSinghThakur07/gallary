"""Signature Orange circular ring contraction from liquid ripple (EI-26)."""

from __future__ import annotations

import bpy  # type: ignore[import-not-found]

from config.brand_reveal_config import REVEAL_STAGES


def build_and_animate_ripple_ring(collection: bpy.types.Collection) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=8, major_radius=0.85, minor_radius=0.012, location=(0.0, 57.6, 1.32))
    ring = bpy.context.active_object
    ring.name = "BRAND_RippleRing_Orange"
    f_ring = REVEAL_STAGES[4][1]
    f_acc = REVEAL_STAGES[6][2]
    ring.scale = (1.35, 1.35, 1.0)
    ring.keyframe_insert(data_path="scale", frame=f_ring)
    ring.scale = (0.18, 0.02, 1.0)
    ring.keyframe_insert(data_path="scale", frame=f_acc)
    for c in list(ring.users_collection):
        c.objects.unlink(ring)
    collection.objects.link(ring)
    return ring
