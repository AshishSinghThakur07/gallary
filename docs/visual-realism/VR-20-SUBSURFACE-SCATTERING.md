# VR-20 — Subsurface Scattering & Natural Material Realism

**Project:** RRGI EXHIBITION 2026

## SSS Presets, Exclusions & Textile Rules (`realism/vr_batch2_presets.py`)

| Preset | SSS Weight | Scale (`m`) | Radius (RGB) | Roughness | Status |
|---|---:|---:|---|---:|---|
| `MAT_StudentSkin` | `0.18` | `0.008` | `(1.0, 0.36, 0.18)` | `0.48` | `PREPARED_FOR_EI_22_23` |
| `MAT_TranslucentIndicatorCap` | `0.22` | `0.004` | `(1.0, 0.55, 0.22)` | `0.28` | `PREPARED_FOR_FUTURE_MODULE` |
| `MAT_CloudyLiquidOptIn` | `0.14` | `0.012` | `(1.0, 0.65, 0.28)` | `0.08` | Opt-in only (not default water) |

- **Strict `SSS_EXCLUSION_LIST` (enforced by `quality_validation.py`):** `MAT_BrushedAluminum`, `MAT_MachinedMetal`, `MAT_DarkSteel`, `MAT_AutomotivePaint`, `MAT_Concrete`, `MAT_BlackRubber`, `MAT_LaboratoryGlass`, `MAT_AutomotiveGlass`, `MAT_CircuitBoard`, `MAT_CopperConductor`, `MAT_SignatureOrange`.
- **Textiles (`TEXTILE_MATERIAL_PRESETS`, zero skin SSS):** `MAT_StudentClothing` (`roughness 0.86`, `sheen 0.38`), `MAT_LabCoat` (`roughness 0.82`, `sheen 0.45`).
- **Glass vs Liquid (`LIQUID_OPTICS_DISTINCTION`):** clear borosilicate glass uses transmission + reflection (`IOR 1.50`, zero SSS); clear water uses transmission + refraction (`IOR 1.33`, zero SSS); scattering applies only to explicitly cloudy liquids.
- **Homepage Application:** Real photography in `HP-05` / `HP-07` untouched; no synthetic SSS shaders added to lightweight real-time WebGL scenes.

## Cross-Module Batch 02 Audit Summary (`VR-11`–`VR-20`)
- **Preloader (`cinematics/engineering-journey/`):** Configs & validation `IMPLEMENTED`; rendered frames / visual inspection `BLOCKED` (Blender & FFmpeg not installed); future vehicle/character/lab modules `PREPARED FOR FUTURE MODULE`.
- **Homepage 3D (`HP-03` `#exhibition`):** Procedural `NoColorSpace` PBR texture sharing extended across `overviewMaterials.ts`, `mechanicalMaterials.ts`, `roboticsMaterials.ts`, and `civilMaterials.ts` (`IMPLEMENTED`, TypeScript/ESLint clean, browser screenshot `NOT TESTED`). Volumetrics, vertex displacement, SSR, real-time DOF & SSS deliberately avoided/disabled for integrated GPU speed.
- **Homepage `HP-01` & `EI-02`:** Intentionally preserved untouched (`NOT APPLICABLE` for SSS/displacement/DOF).
- **Homepage `HP-02`, `HP-04`–`HP-07` (DOM/SVG/CSS):** `NOT APPLICABLE` for 3D shader effects; editorial Swiss polish preserved.
- **Student character validation:** Pending `EI-22`/`EI-23` model creation (`NOT TESTED` — zero fabricated character renders).
