"""Deterministic droplet kinematics, impact ripple & EI-26 handoff evaluator (VR-28).

Pure Python (`bpy`-free) so offline verification can assert gravity acceleration,
separation stage continuity, meniscus bounds, and ripple damping directly.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.fluid_config import (
    BEAKER_SPEC,
    COLOR_TRANSITION_SPEC,
    DROPLET_TIMING,
    EI26_HANDOFF_CONTRACT,
    SIMULATION_METHOD,
)
from modules.laboratory.liquid_bubbles import generate_bubble_tracks
from modules.laboratory.liquid_ripples import evaluate_ripple_height_m


def evaluate_droplet_state(frame: float) -> Dict[str, object]:
    """Return droplet stage, height z (m), and elongation scale [sx, sy, sz]."""
    tip_z = float(DROPLET_TIMING["pipette_tip_z_m"])
    surf_z = float(BEAKER_SPEC["liquid_level_z_m"])
    f_gather = float(DROPLET_TIMING["gather_start_frame"])
    f_elong = float(DROPLET_TIMING["elongate_start_frame"])
    f_sep = float(DROPLET_TIMING["pinch_separate_frame"])
    f_imp = float(DROPLET_TIMING["impact_frame"])
    g_eff = float(DROPLET_TIMING["gravity_m_s2"]) * (float(DROPLET_TIMING["cinematic_time_scale"]) ** 2)
    fps = float(DROPLET_TIMING["fps"])

    if frame < f_gather:
        return {"stage": "hidden", "z_m": tip_z, "scale_xyz": (0.01, 0.01, 0.01), "visible": False}
    if frame < f_elong:
        u = (frame - f_gather) / max(1.0, f_elong - f_gather)
        s = 0.25 + 0.75 * u
        return {"stage": "gathering", "z_m": tip_z - 0.002 * u, "scale_xyz": (s, s, s), "visible": True}
    if frame < f_sep:
        u = (frame - f_elong) / max(1.0, f_sep - f_elong)
        stretch = 1.0 + (float(DROPLET_TIMING["max_elongation_ratio"]) - 1.0) * u
        rad_s = 1.0 / (stretch ** 0.5)
        return {"stage": "elongating", "z_m": tip_z - 0.005 * u, "scale_xyz": (rad_s, rad_s, stretch), "visible": True}
    if frame <= f_imp:
        dt = (frame - f_sep) / fps
        dt_total = (f_imp - f_sep) / fps
        # Exact normalized gravity trajectory matching pipette tip -> beaker surface cleanly
        drop_span = tip_z - 0.005 - surf_z
        grav_norm = (0.5 * g_eff * dt * dt) / max(1e-6, 0.5 * g_eff * dt_total * dt_total)
        z_m = (tip_z - 0.005) - drop_span * grav_norm
        return {"stage": "falling", "z_m": z_m, "scale_xyz": (0.86, 0.86, 1.32), "visible": True}
    return {"stage": "merged", "z_m": surf_z, "scale_xyz": (0.01, 0.01, 0.01), "visible": False}


def validate_fluid_system() -> Dict[str, object]:
    tracks = generate_bubble_tracks()
    drop_gather = evaluate_droplet_state(418)
    drop_fall_a = evaluate_droplet_state(440)
    drop_fall_b = evaluate_droplet_state(448)
    drop_impact = evaluate_droplet_state(452)
    ripple_center_imp = evaluate_ripple_height_m(0.0, 452)
    ripple_mid = evaluate_ripple_height_m(0.02, 470)
    ripple_wall = evaluate_ripple_height_m(BEAKER_SPEC["inner_radius_m"], 470)
    ripple_settled = evaluate_ripple_height_m(0.01, 528)

    ok = (
        drop_fall_b["z_m"] < drop_fall_a["z_m"]
        and abs(float(drop_impact["z_m"]) - float(BEAKER_SPEC["liquid_level_z_m"])) < 1e-4
        and abs(ripple_wall) < 1e-6
        and abs(ripple_settled) < abs(ripple_mid) + 1e-4
        and len(tracks) == 18
        and bool(COLOR_TRANSITION_SPEC["stylized_illustrative_only"])
    )
    return {
        "ok": ok,
        "simulation_method": SIMULATION_METHOD,
        "droplet_gather_stage": drop_gather["stage"],
        "droplet_fall_z_440": round(float(drop_fall_a["z_m"]), 5),
        "droplet_fall_z_448": round(float(drop_fall_b["z_m"]), 5),
        "ripple_center_at_impact_m": round(ripple_center_imp, 6),
        "ripple_mid_470_m": round(ripple_mid, 6),
        "ripple_wall_470_m": round(ripple_wall, 6),
        "ripple_settled_528_m": round(ripple_settled, 6),
        "bubble_tracks_count": len(tracks),
        "handoff_frame": EI26_HANDOFF_CONTRACT.transition_ready_frame,
        "handoff_anchor": EI26_HANDOFF_CONTRACT.transition_target_anchor,
    }


if __name__ == "__main__":
    res = validate_fluid_system()
    print(json.dumps(res, indent=2))
    raise SystemExit(0 if res["ok"] else 1)
