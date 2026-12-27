# AN-09 — Premium Materials & Cinematic Lighting

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-09-CINEMATIC-LIGHTING.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Lighting Architecture (`ExhibitionLighting.tsx`)

Replaces static `FoundationLighting` inside `LightingGroup` when `useCinematicLighting` is active (zero duplicate lighting rigs, zero post-processing/bloom):

| Light | Construction Intensity | Final Intensity | Position / Role |
|---|---|---|---|
| Ambient | `0.24` | `0.36` | Warm Ivory baseline fill |
| Hemisphere | `0.36` | `0.56` | Warm Ivory sky / Elevated Navy ground |
| Key Directional | `1.05` | `1.78` | `[11.5, 16.5, 10.2]`, soft shadows (`bounds: 10.5`, bias `-0.00035`) |
| Rim Directional | `0.32` | `0.72` | `[-10.5, 8.8, -9.2]`, cool architectural silhouette separation |
| Aisle Warm Point (`HIGH`) | `0` | `0.65` | `[0, 3.6, -0.4]`, distance `11.5`, gentle interior warmth |
| Gateway Accent Point (`HIGH`/`BALANCED`) | `0` | `1.45` | `[0, 2.35, 5.15]`, distance `7.2`, Signature Orange portal emphasis |

## 2. Booth Illumination & Exposure

- Rear booths (`A–C`) carry thin overhead emissive strips sharing a single disposed `MeshStandardMaterial` (`emissive: #FF8500`, `0 → 0.65`, `toneMapped: false`) — zero extra point lights!
- Renderer exposure tuned to `1.02` (`THREE.ACESFilmicToneMapping`) so Warm Ivory retains crisp tonal separation and Signature Orange never clips.

## 3. Lighting Activation Timeline (`0.00–0.50s` local / `2.50–3.00s` global)

- `0.00–0.16s` Primary rig settles (`sine.inOut`)
- `0.06–0.26s` Subtle warm central aisle bounce (`power2.out`)
- `0.14–0.36s` Overhead booth emissive strips (`power2.out`)
- `0.30–0.50s` Entrance gateway accent light (`power2.out`)

## 4. Quality Profiles (`LIGHTING_QUALITY_DETAILS`)

- `HIGH`: Key shadows (`2048`), aisle light, gateway light, booth strips.
- `BALANCED`: Key shadows (`1024`), gateway light, booth strips (aisle light omitted).
- `LOW`: Ambient + hemisphere + key + rim only (no dynamic shadows or extra lights/strips).

## 5. Files Created & Modified

- Created: `config/lightingConfig.ts`, `animation/lightingActivationTimeline.ts`, `scene/lighting/ExhibitionLighting.tsx`, `docs/exhibition-entrance/AN-09-CINEMATIC-LIGHTING.md`.
- Modified: `ExhibitionScene.tsx`, `ExhibitionCanvas.tsx`, `dev/EnvironmentPreview.tsx`, `index.ts`.
- Verification: `npm run typecheck` + targeted ESLint reported in final response. No `npm run build` executed.
- **AN-10 Readiness:** **READY** (completed below).
