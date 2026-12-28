# VR-29 — Physically Based Kinematics & Mechanical Accuracy

**Project:** RRGI EXHIBITION 2026

## Motion System Audit & Transform Ownership (`KINEMATICS_RULES`)

| System | Status | Single Transform Owner | Verified Numerical Result |
|---|---|---|---|
| Processor install & traces (`EI-06`) | `IMPLEMENTED` | `electronics_animation.py` | Dry-run `ok: true` |
| Industrial robot & rail (`EI-07`) | `IMPLEMENTED` | `robot_motion.py` + `CHILD_OF` | 15 IK poses, sub-mm FK accuracy |
| Inline-4 engine slider-crank (`EI-08`/`EI-09`) | `IMPLEMENTED` | Baked `piston_kinematics.py` | `max_rod_length_error_m = 2.78e-17` |
| Master frames `1–110` (`EI-10`) | `IMPLEMENTED` | `mechanical_assembly_master.py` | `8` non-overlapping spans, `0` conflicts |
| Laboratory droplet & ripple (`VR-28`) | `IMPLEMENTED` | `liquid_motion.py` | Verified gravity & wall fade |
| Hybrid vehicle wheels (`EI-11`–`EI-17`) | `PREPARED_FOR_FUTURE_MODULE` | `theta = d / r` contract | N/A (not yet modeled) |
| Bridge sequential build (`EI-18`–`EI-19`) | `PREPARED_FOR_FUTURE_MODULE` | Supports → deck → car | N/A |
| Student gait (`EI-22`–`EI-23`) | `PREPARED_FOR_FUTURE_MODULE` | Zero foot sliding rule | N/A |
| Homepage `HP-03` engine & civil car | `IMPLEMENTED` | Deterministic `7s` clock (`rollingWheelAngle`) | Type/lint verified |

## Verification
- Re-ran `validate_kinematics.py` and `animation/liquid_motion.py` offline — both exited `0`.
- Visual continuity inspection across shots: `BLOCKED` (Blender unavailable).
