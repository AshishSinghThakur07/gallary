# VR-23 — Micro Scratches & Manufacturing Imperfections

**Project:** RRGI EXHIBITION 2026

## Procedural Micro-Scratch Presets (`MICRO_SCRATCH_PRESETS` in `realism/vr_batch3_presets.py`)
Clean, newly manufactured equipment only — zero rust, dents, deep gouges, or dirty glassware:

| Surface | Pattern | Depth | Scale | Wear Profile |
|---|---|---:|---:|---|
| `piston_crown_lathe` | `circular_machining` | `0.018` | `96.0` | `new_machined` |
| `crankshaft_journal` | `circular_machining` | `0.014` | `92.0` | `precision_polished` |
| `crankshaft_web` | `isotropic_cast` | `0.028` | `28.0` | `forged_new` |
| `robot_joint_collar` | `brushed_linear` | `0.016` | `64.0` | `clean_industrial` |
| `automotive_clearcoat` | `micro_orange_peel` | `0.004` | `140.0` | `showroom_new` |
| `processor_heat_spreader` | `brushed_linear` | `0.008` | `110.0` | `clean_silicon` |
| `laboratory_glass` | `none_clean` | `0.0` | `0.0` | `optically_clean` |

## Complete Homepage Three.js PBR Rollout (`9 / 9` Modules)
All 9 `HP-03` material modules now share the exact same **7** globally cached `128×128` `NoColorSpace` deterministic texture pairs (`shared/proceduralTextures.ts`, zero `Math.random` flicker / swimming, ~450 KB total GPU RAM):
`SharedMaterials.ts`, `overviewMaterials.ts`, `mechanicalMaterials.ts`, `roboticsMaterials.ts`, `civilMaterials.ts`, `energyMaterials.ts`, `computingMaterials.ts`, `electronicsMaterials.ts`, and `biotechMaterials.ts` (optical `labGlass` left untouched and clean).

## Verification
- **Status:** Blender configs `IMPLEMENTED` / renders `BLOCKED`; Three.js `9/9` modules `IMPLEMENTED` (ESLint + TS clean, browser visual check `NOT TESTED`).
