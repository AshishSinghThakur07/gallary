# EI-08 — Four-Cylinder Engine & Exploded-View Modeling

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-08` — Inline-4 Engine Block, Internals, Exploded-View & Cutaway (`03_MECHANICAL_ENGINE`)  
**Date:** `2026-12-28`  
**Anchor:** `ENGINE_ASSEMBLY_CENTER` (`-4.2, -1.6, 1.05 m`)  
**Website Modifications:** None (`EI-02` untouched; no production build run)  
**Rendered Engine Stills:** **None** (Blender not installed locally)

---

## 1. Authoritative Dimensional Configuration (`config/engine_config.py`)
- **Type:** Educational inline-4 flat-plane `180°` engine (crankshaft longitudinal along `+Y`).
- **Derived geometry:** Bore `84 mm` (`r = 0.042 m`), piston `r = 0.0405 m` (`1.5 mm` visual radial clearance), stroke `84 mm` (`r_crank = 0.042 m`), rod pin-to-pin length `0.148 m` (`L/r = 3.52`), phase offsets `(0, π, π, 0)` (cylinders `1&4` paired, `2&3` paired).
- **Clearances verified numerically:** `TDC pin = +0.122 m`, `BDC pin = +0.038 m`, `TDC crown = +0.154 m`, block deck `= +0.162 m` (`8.0 mm` deck clearance).

## 2. Module Breakdown & Hierarchy
```text
ENGINE_ROOT (ENGINE_ASSEMBLY_CENTER)
  ├─ ENGINE_BLOCK (+ ENGINE_BoreLiner_01..04 + separable ENGINE_BLOCK_FrontWall + ENGINE_Intake_Plenum)
  ├─ CYLINDER_HEAD, VALVE_COVER (+ restrained orange accent stripe), OIL_PAN
  ├─ CRANKSHAFT_ROOT -> CRANKSHAFT, CRANK_Pin_01..04, CRANK_Web_*, FLYWHEEL, ENGINE_Front_Pulley
  ├─ PISTON_01..04_ROOT -> Body (shared mesh) + WristPin (shared mesh)
  ├─ ROD_01..04_ROOT (pivot at big-end crankpin) -> Beam (0.148 m shared) + BigEnd (shared)
  ├─ ENGINE_MOUNT_POINTS, ENGINE_LIFT_POINTS (orange lugs matched to TOOL_B_ENGINE_FIXTURE)
  └─ CUTAWAY_CONTROLS
```

## 3. Exploded-View, Cutaway & Lifting Contract
- **Exploded transforms (`animation/engine_exploded_view.py`):** Maps `0.0` (assembled) ↔ `1.0` (exploded) cleanly along vertical installation axes with cached rest heights so full recovery is exact.
- **Cutaway (`modules/mechanical/engine_cutaway.py`):** Cleanly toggles `ENGINE_BLOCK_FrontWall` (`+X` side facing mechanical camera) — avoids overlapping semi-transparent surfaces.
- **Robotic lifting (`ENGINE_CONTRACT`):** Exposes `ENGINE_LIFT_POINTS` matched to `TOOL_B_ENGINE_FIXTURE`, `ENGINE_INSTALL_TARGET`, and `FLYWHEEL`.

## 4. Verification Results & Limitations
- **Verified offline (`Python 3.11`):** `py_compile` across all `.py` files and `build_engine_preview.py --dry-run` (all clearances, `L/r`, phase offsets, deck margin, exploded transforms, and contract valid).
- **NOT EXECUTED (Blender not installed):** Live Blender build (`ei08-engine.blend`) and visual preview renders (`assembled`, `exploded`, `cutaway`).
- **Note:** Educational cinematic model — not production engine CAD or combustion simulation.
- **EI-09 readiness:** **Ready** to implement exact crankshaft–rod–piston slider-crank animation across `S02` (`40–96`).
