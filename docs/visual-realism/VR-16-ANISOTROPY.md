# VR-16 — Anisotropic Reflections & Brushed Metal

**Project:** RRGI EXHIBITION 2026

## Grain Orientation Registry (`ANISOTROPIC_GRAIN_SPECS`)
Implemented in `realism/vr_batch2_presets.py`, aligned to `realism/surface_imperfections.py` (`build_imperfection_signal`) and `realism/material_library.py`:

| Material / Component | Pattern | Anisotropic Strength | Rotation | Scale | Enabled |
|---|---|---:|---:|---:|---|
| `MAT_BrushedAluminum` | `brushed_linear` | `0.42` | `0.25` | `64.0` | Yes |
| `MAT_MachinedMetal` | `brushed_linear` | `0.35` | `0.0` | `85.0` | Yes |
| `MAT_PolishedPiston` | `circular_machining` | `0.55` | `0.0` | `96.0` | Yes |
| `flywheel_face` | `circular_machining` | `0.48` | `0.0` | `72.0` | Yes |
| `wheel_hub` | `circular_machining` | `0.44` | `0.0` | `68.0` | Yes |
| `crankshaft_journal` | `circular_machining` | `0.50` | `0.0` | `92.0` | Yes |
| `crankshaft_web` | `isotropic_cast` | `0.0` | `0.0` | `28.0` | **No** (forged/cast contrast) |
| `MAT_SignatureOrange` | `dielectric_coat` | `0.0` | `0.0` | `0.0` | **No** (painted robot shell) |

## Real-Time Three.js Engineering Tradeoff
- Three.js `0.188.0` supports shader `anisotropy` on `MeshPhysicalMaterial`, **but** primitive cylinders without explicit vertex tangent attributes rely on derivative-based tangent frames that can show seam pinching near cylinder caps and add fragment cost on `Intel UHD Graphics`.
- Therefore, real-time scenes (`SharedMaterials.ts`, `overviewMaterials.ts`, `mechanicalMaterials.ts`, `roboticsMaterials.ts`, `civilMaterials.ts`) use **directional brushed `normalMap` + `roughnessMap`** (`kind: 'brushed'`, `NoColorSpace`) on `MeshStandardMaterial` — achieving directional highlight breakup at zero tangent-seam or shader-compile penalty. True Principled BSDF `Anisotropic` stays in Blender (`realism/material_library.py`).
- Painted orange robot housings (`armOrange`, `orangePainted`, `MAT_SignatureOrange`) remain strictly non-anisotropic.

## Verification
- `quality_validation.py` asserts `ANISOTROPIC_GRAIN_SPECS["MAT_SignatureOrange"]["enabled"] == False`.
- Highlight motion inspection across rotating crankshaft/pistons: `BLOCKED` (no Blender).
