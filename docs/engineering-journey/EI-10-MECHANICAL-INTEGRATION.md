# EI-10 — Robotic Engine Assembly & Cinematic Integration

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-10` — First Major Cinematic Integration Milestone (Frames `1–110`, `3.67s @ 30 FPS`)  
**Date:** `2026-12-28`  
**Website Modifications:** None (`EI-02` untouched; no production build run)  
**Rendered Preview Footage:** **None** (Blender not installed locally)

---

## 1. Unified Sequence & Non-Overlapping Transform Ownership

`animation/mechanical_assembly_master.py` integrates `EI-06` electronics, `EI-07` robotic arm, `EI-08` inline-4 engine, `EI-09` slider-crank kinematics, clean industrial workstation supports, and a development-only vehicle proxy (`DEV_PROXY_Vehicle_Chassis`, `hide_render=True`).

| Window (Frames) | System / State | Authoritative Owner |
|---|---|---|
| `1–39` | `EI-06` PCB install, traces & controller pulse | `electronics_animation` |
| `30–45` | Causal robot activation (`REST → ACTIVATION`) | `robotics_engine_transfer` |
| `40–52` | `EXPLODED` engine over cradle | `engine_exploded_assembly` |
| `46–63` | Crankshaft & oil-pan vertical alignment | `engine_exploded_assembly` |
| `55–71` | Piston & rod alignment (completed before demo) | `engine_exploded_assembly` |
| `64–76` | Cylinder head & valve cover seating | `engine_exploded_assembly` |
| `72–91` | `CUTAWAY_REVEAL` & `KINEMATIC_DEMONSTRATION` (`1.0` rev @ `18.95°/frame`) | `ei09_slider_crank` |
| `92–96` | `ENCLOSURE_RESTORED` + `TOOL_B` fixture alignment | `engine_cutaway` / `robot_rig` |
| `96–102` | `LIFTING` (rigid `CHILD_OF` transfer on `ENGINE_ROOT`) | `robot_tool_b_child_of` |
| `102–110` | `TRANSFERRING` → `READY_FOR_INSTALLATION` `(0.0, 1.15, 1.05)` | `robot_tool_b_child_of` |

## 2. Motivated Match-Cut Transitions & Vehicle Handoff
- `ELEC_Output_Connector → ELEC_Robot_Controller` (`30`)
- `JNT_Shoulder → CRANKSHAFT_ROOT` (`46`)
- `PISTON_01_Body → ENGINE_BoreLiner_01` (`62`)
- `TOOL_B_ENGINE_FIXTURE → ENGINE_INSTALL_TARGET` (`108`)
- Handoff world position `(0.0, 1.15, 1.05 m)` aligns XY directly onto `ENGINE_INSTALL_TARGET` for **`EI-11`** hybrid vehicle chassis drop-in.

## 3. Files Created
- `config/mechanical_sequence_config.py`
- `modules/mechanical_workstation.py`
- `animation/engine_installation_sequence.py`
- `animation/robotics_engine_transfer.py`
- `animation/mechanical_assembly_master.py`
- `scripts/validate_mechanical_sequence.py`
- `scripts/render_mechanical_preview.py`
- `docs/engineering-journey/EI-10-MECHANICAL-INTEGRATION.md`

## 4. Verification & Limitations
- **Verified offline (`Python 3.11`):** `py_compile` across all `.py` files and `validate_mechanical_sequence.py --dry-run` (zero transform-ownership conflicts, strict causal ordering, `18.95°/frame` demo rate, exact XY vehicle handoff match).
- **NOT EXECUTED (Blender not installed):** Visual `DRAFT` preview frames `(1, 30, 39, 46, 62, 72, 82, 92, 96, 110)` and `1–110` motion footage under `previews/ei10-mechanical/`.
- **EI-11 readiness:** **Ready** to replace `DEV_PROXY_Vehicle_Chassis` with the original hybrid vehicle chassis, suspension, axles, and wheels.
