# AN-03 — 3D Exhibition Environment Foundation

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-03-3D-ENVIRONMENT.md`  
**Date:** 2026-12-27  
**Status:** Completed (foundation environment + dev-only preview; existing `BrandedEntrance.tsx` untouched)

---

## 1. Implemented Scene Architecture

```text
ExhibitionScene
├── EnvironmentGroup          # SceneEnvironment (Deep Navy #101B35 + optional subtle fog)
├── OrthographicCamera        # SceneCamera (responsive [+X, +Y, +Z] isometric framing; dev OrbitControls)
├── LightingGroup             # FoundationLighting (ambient + hemisphere + key directional + cool rim)
├── GroundGroup               # SceneGround (matte navy ground plane + elevated-tone center mat)
├── ArchitectureGroup
│   ├── SceneBoundaryGuides   # SceneBoundaries (reserved platform, aisle & Booth A–F footprint lines)
│   └── DevValidationObjects  # ValidationObjects (strictly DEV-only temporary trio)
├── ExhibitGroup              # Reserved anchor for AN-07
└── RoboticAssemblyGroup      # Reserved anchor for AN-08
```

## 2. Canvas Configuration (`ExhibitionCanvas.tsx`)

- Single controlled `@react-three/fiber` `<Canvas orthographic>` with `frameloop="demand"` by default (zero idle GPU loop) and `'always'` option for active animation timelines.
- DPR clamped strictly via `QualityProfile.maxDpr` (`2.0` / `1.5` / `1.15`).
- Tone mapping: `THREE.ACESFilmicToneMapping`, exposure `1.0`, `alpha: false`.
- Wrapped in `CanvasErrorBoundary` + decorative container (`aria-hidden="true"`, `role="presentation"`, `pointer-events-none` unless `enableDevControls` is enabled).
- Skips WebGL initialization completely when `profile.useWebGL` is `false`, reporting the fallback reason via `onFailure`.

## 3. Isometric Camera Configuration (`SceneCamera.tsx`)

- Uses Three.js **orthographic projection** to produce a crisp miniature architectural scale-model look with minimal perspective distortion.
- Initial `establishing` preset (`sceneConfig.ts`): position `[13.5, 10.2, 13.8]`, target `[0, 0.7, 0]`, `near: -20`, `far: 90`.
- `OrbitControls` from `@react-three/drei` are strictly gated behind `import.meta.env.DEV && enableDevControls` — never active in production.

## 4. Responsive Camera Framing (`renderingUtils.ts`)

`computeIsometricOrthoZoom(viewportWidth, viewportHeight, SCENE_DIMENSIONS)` computes dynamic orthographic zoom from the projected isometric span of the platform + rear wall height and viewport aspect ratio:
- Portrait mobile (`aspect < 0.85`): safe margin factor `0.82`
- Tablet / near-square (`0.85 ≤ aspect < 1.3`): `0.78`
- Landscape desktop / ultrawide (`aspect ≥ 1.3`): `0.72` (extra breathing room for future branding)
- Clamped within `[18, 96]` and recomputed reactively via `useThree().size` with zero renderer re-initialization.

## 5. Coordinate Conventions & Spatial Planning

- `Y` = height, `X` = horizontal, `Z` = depth, `[0, 0, 0]` = exhibition center, `groundPlaneY = 0`.
- Reserved footprint guides (`SceneBoundaries.tsx`) outline the `13.6 × 9.6` platform, `2.8` central aisle, and Booths `A–F` directly from `BOOTH_CONFIGS` so AN-04 through AN-08 align without repositioning.

## 6. Ground Environment & Lighting

- **Ground (`SceneGround.tsx`):** `64 × 64` matte Deep Navy (`#101B35`, roughness `0.96`) ground plane + subtle center mat (`#1A2847`, roughness `0.92`) receiving shadows. Distinct from the future raised exhibition platform (AN-05).
- **Lighting (`FoundationLighting.tsx`):** 4-light architectural rig — ambient (`0.36`), hemisphere (`0.52`), primary directional key (`1.65` at `[11, 16, 10]`, shadow map `2048`/`1024`/off per profile), and cool rim/fill directional (`0.65` at `[-10, 8, -9]`). No bloom, spotlights, or volumetric effects.

## 7. Rendering Quality Integration

Driven exclusively by AN-02 `QUALITY_PROFILES`:
- `HIGH`: DPR ≤ `2.0`, shadows `2048`, antialias on.
- `BALANCED`: DPR ≤ `1.5`, shadows `1024`, antialias on.
- `LOW`: DPR ≤ `1.15`, shadows disabled, antialias off.
- `SVG` / `STATIC`: WebGL `<Canvas>` not mounted; reports fallback eligibility immediately.

## 8. Scene Readiness, Failure Handling & Resource Management

- `useSceneReadiness` tracks `rendererReady`, `cameraReady`, `sceneMounted`, `firstFrameRendered`, `contextLost`, and `error` with idempotent `onReady` / `onFailure` callbacks and zero fake percentages.
- `attachContextLossListeners` handles `webglcontextlost` (`event.preventDefault()`) and `webglcontextrestored`, detaching cleanly on unmount / Strict Mode double-mount.
- `SceneBoundaries` explicitly disposes manually allocated `BufferGeometry` and `LineBasicMaterial` instances in `useEffect` cleanup.
- Dev-only `ValidationObjects` (matte block, Warm Ivory pedestal, Signature Orange cube) are strictly gated behind `import.meta.env.DEV` so they never ship in production.

## 9. Development Preview Instructions

Run `npm run dev` and open **`http://localhost:5173/style-guide`** (scroll to the bottom). The lazy-loaded **`DEV ONLY — AN-03 Preview`** panel lets you toggle `HIGH` / `BALANCED` / `LOW` profiles, `Validation Trio`, `Footprint Guides`, and `Orbit Controls`, and inspect live readiness state. Zero new public routes were added.

## 10. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/utils/renderingUtils.ts`
- `src/components/motion/exhibition-entrance/hooks/useSceneReadiness.ts`
- `src/components/motion/exhibition-entrance/scene/SceneEnvironment.tsx`
- `src/components/motion/exhibition-entrance/scene/SceneCamera.tsx`
- `src/components/motion/exhibition-entrance/scene/SceneGround.tsx`
- `src/components/motion/exhibition-entrance/scene/SceneBoundaries.tsx`
- `src/components/motion/exhibition-entrance/scene/FoundationLighting.tsx`
- `src/components/motion/exhibition-entrance/scene/ValidationObjects.tsx`
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
- `docs/exhibition-entrance/AN-03-3D-ENVIRONMENT.md`

**Modified:**
- `src/components/motion/exhibition-entrance/index.ts` (exported new modules)
- `src/pages/StyleGuidePage.tsx` (added lazy `import.meta.env.DEV`-gated preview block only)

## 11. Verification & Limitations

- TypeScript & targeted ESLint verification reported in the final response.
- **No production build (`npm run build`) executed** per AN-03 policy.
- Webview browser window disconnected earlier after a server restart; live interactive WebGL screenshot verification of `/style-guide` should be checked directly in the user's open browser tab at `http://localhost:5173/style-guide`.
- Provisional values: establishing camera vector `[13.5, 10.2, 13.8]`, fog range `28–58`, and center mat padding `+4.4`.

## 12. Readiness for AN-04

**Status:** **READY FOR AN-04** (Engineering Blueprint drawing layer inside `ArchitectureGroup`).
