# VR-21 — Transmission, Refraction & Optical Materials

**Project:** RRGI EXHIBITION 2026

## Optical Material Presets (`OPTICAL_MATERIAL_PRESETS` in `realism/vr_batch3_presets.py`)

| Preset | Base Canonical Spec | IOR | Transmission | Roughness | Thickness (`mm`) | Nested Priority | Driver Visible |
|---|---|---:|---:|---:|---:|---:|---|
| `MAT_AutomotiveWindshield` | `MAT_AutomotiveGlass` | `1.52` | `0.68` | `0.04` | `5.5` | `1` | Yes |
| `MAT_AutomotiveWindow` | `MAT_AutomotiveGlass` | `1.52` | `0.45` | `0.06` | `4.0` | `1` | Yes |
| `MAT_HeadlightLens` | `MAT_LaboratoryGlass` | `1.49` | `0.90` | `0.05` | `4.0` | `1` | No |
| `MAT_ArchitecturalGlass` | `MAT_AutomotiveGlass` | `1.52` | `0.60` | `0.04` | `8.0` | `1` | No |
| `MAT_SolarProtectiveGlass` | `MAT_SolarCell` | `1.50` | `0.85` | `0.08` | `3.2` | `1` | No |
| `MAT_LaboratoryGlass` | `MAT_LaboratoryGlass` | `1.50` | `0.88` | `0.04` | `3.5` | `2` | No |
| `MAT_TransparentPolymer` | `MAT_LaboratoryGlass` | `1.49` | `0.72` | `0.14` | `2.5` | `1` | No |
| `MAT_ScientificLiquid` | `MAT_ScientificLiquid` | `1.33` | `0.58` | `0.06` | `0.0` | `3` | No |

## Nested Dielectric & Real-Time Application
- **Glass-to-liquid interface (`VR-28`):** `modules/laboratory/liquid_surface.py` keeps a `0.4 mm` inward clearance (`inner_radius_m - 0.0004`) between liquid volume and inner borosilicate glass wall to avoid coincident internal faces.
- **Homepage Three.js (`HP-03`):** `biotechMaterials.ts` leaves `labGlass` optically clean (`roughness 0.14`, `opacity 0.48`, `depthWrite: false`), `energyMaterials.ts` & `overviewMaterials.ts` use `MeshPhysicalMaterial` clearcoat on `solarCell`/`solarBlue` glazing, avoiding heavy full-screen transmission render passes on integrated GPUs.

## Verification
- `quality_validation.py` asserts every preset resolves to `MATERIAL_SPECS` and IOR stays inside `[1.30, 1.60]`.
- Multi-angle refraction visual inspection: `BLOCKED` (Blender unavailable).
