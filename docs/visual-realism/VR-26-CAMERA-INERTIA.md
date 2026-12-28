# VR-26 — Camera Inertia & Professional Movement

**Project:** RRGI EXHIBITION 2026

## Shot Inertia Profiles (`CAMERA_INERTIA_PROFILES` in `realism/vr_batch3_presets.py`)
- **Default camera shake:** `DEFAULT_CAMERA_SHAKE_ENABLED = False` (enforced by `quality_validation.py`).
- **Interpolation:** `AUTO_CLAMPED` Bezier tangents across non-cyclic camera rig (`config/camera_config.py`) preventing overshoot and whip-pans:
  - `S01_electronics`: `precision_macro_slider`
  - `S02_engine`: `controlled_industrial_dolly`
  - `S03_S05_robotics`: `restrained_tracking_anticipation`
  - `S06_vehicle_reveal`: `slow_automotive_product`
  - `S07_bridge`: `wide_architectural_tracking`
  - `S08_student`: `human_height_tracking`
  - `S09_S10_lab`: `subtle_scientific_macro`

## Homepage Three.js Camera Rig Verification
- `IllustrationCameraRig.tsx`: single-owner deterministic quaternion derivation directly from C1-smooth timeline poses — zero drift across loops, zero rolling, zero per-frame GC allocations, instant seek/replay accuracy.
- `ResonanceFieldScene.tsx` & `EI-02`: reduced-motion compatible (`useReducedMotion()`).

## Verification
- Motion continuity preview inspection for `EI-27`: `BLOCKED` (Blender unavailable). No timing changes required.
