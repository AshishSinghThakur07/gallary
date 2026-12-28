# VR-27 — Secondary Motion & Physical Reaction Systems

**Project:** RRGI EXHIBITION 2026

## Secondary Motion Registry (`SECONDARY_MOTION_SPECS` in `realism/vr_batch3_presets.py`)
Prefer deterministic authored curves and damped responses over expensive full dynamic physics solvers:

| Element | Rule |
|---|---|
| `robot_cable_harness` | Driven curve endpoints + subtle damped lag; zero housing penetration |
| `rigid_gripper_payload` | Zero decorative wobble on rigid mechanical clamps |
| `engine_lift_mass` | Slow accel, stable orientation, deliberate bay settling |
| `vehicle_suspension` | Restrained accel squat / brake dive pitch; continuous tire-road contact |
| `battery_lock_engagement` | Decelerated seating + latch closure; zero sparks or bounce |
| `solar_hinge_deployment` | Damped lock settle; zero continuous oscillation |
| `student_textiles` | Authored arm swing + coat lag (no cloth sim unless visually required) |
| `laboratory_liquid` | Impact-driven damped wave ripples via `animation/liquid_motion.py` |

## Homepage Application
- Editorial typography, Swiss broadsheet cards (`#programme`), and navigation retain crisp static framing — zero continuous decorative bouncing.
- `HP-03` animated linkages stay deterministic without physics engines.

## Verification
- Primary-to-secondary motion inspection: `BLOCKED` (Blender unavailable) / future modules `PREPARED FOR FUTURE MODULE`.
