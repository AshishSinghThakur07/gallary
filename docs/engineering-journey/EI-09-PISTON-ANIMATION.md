# EI-09 — Mechanically Synchronized Engine Animation

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-09` — Slider-Crank Kinematics & Cutaway Demonstration (`S02`, Frames `40–96`)  
**Date:** `2026-12-28`  
**Website Modifications:** None  
**Rendered Motion Previews:** **None** (Blender not installed locally)

---

## 1. Kinematic Implementation Method
Uses **deterministic baked per-frame native Blender keyframes** (`LINEAR` segment interpolation between exact frame samples) derived from ONE authoritative crankshaft angle `θ(f)` in `utils/mechanical_math.py`. Chosen over playback-only frame-change handlers so isolated single-frame renders, scrubbing, and re-opening `.blend` files stay 100% deterministic with zero driver security prompts.

*(Idealized educational mechanical visualization — does not model combustion, friction, thermodynamics, or engine performance.)*

## 2. Equations & Phase Relationships
- **Axis & convention:** Longitudinal crankshaft rotating around `+Y`, crank radius `r = 0.042 m`, rod length `L = 0.148 m` (`L/r = 3.52`).
- **Crankpin:** $x_p = r \sin(\theta + \phi_i)$, $z_p = z_c + r \cos(\theta + \phi_i)$
- **Piston wrist pin (`X = 0`):** $z_w = z_p + \sqrt{L^2 - x_p^2}$
- **Connecting rod rotation (`+Y`):** $\beta = \operatorname{atan2}(-x_p,\ z_w - z_p)$
- **Geometric crank phases (`180°` inline-4):** `P1 = 0°`, `P2 = 180°`, `P3 = 180°`, `P4 = 0°` (distinct from combustion firing order).
- **Flywheel & front pulley:** Rigidly parented to `CRANKSHAFT_ROOT` for 1:1 synchronized rotation.

## 3. Timeline & Educational Speed
- Cutaway opens: frame **`46`** (`ENGINE_BLOCK_FrontWall` hides cleanly).
- Motion window: frames **`48–88`** (`40` frames = `1.33s @ 30 FPS`).
- Revolutions: **`2.0` full turns** (`18° / frame`) — crisp, readable slow-motion well below the `180°/frame` Nyquist reverse-spin threshold.
- Cutaway closes: frame **`90`** prior to robotic lifting in `EI-10`.

## 4. Numerical Validation & Limitations
- Executed `utils/validate_kinematics.py` across **`0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°, 360°`** (`tol = 1e-9 m`) — actual JSON output reported in the EI-09 summary.
- **NOT EXECUTED (Blender not installed):** Live Blender `.blend` bake inspection and rendered TDC / mid-angle / BDC preview stills.
- **EI-10 readiness:** **Ready** to integrate engine assembly, exploded→assembled sequence, and robotic lift transfer onto `ENGINE_INSTALL_TARGET`.
