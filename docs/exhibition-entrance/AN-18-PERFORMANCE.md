# AN-18 — Advanced Performance & Resource Optimization

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-18-PERFORMANCE.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Performance Audit Methodology (Evidence-First)

Performed static codebase audit across all **108 TypeScript/TSX modules** under `src/components/motion/exhibition-entrance/` plus `vite.config.ts` and `package.json`.  
No production build was executed (`npm run build` remains reserved for AN-20), and **no fake numeric frame rates, Lighthouse scores, or bundle-size percentages are claimed**.

## 2. JavaScript Import & Lazy-Loading Strategy

- **Zero-Three.js isolation verified:** `controller/`, `config/entrancePolicy.ts`, `utils/sessionStorageUtils.ts`, `hooks/useEntranceEligibility.ts`, and `fallback/` contain **zero imports** from `three`, `@react-three/fiber`, or `@react-three/drei`.
- **Vite configuration (`vite.config.ts`):** Kept clean and minimal (no brittle `manualChunks` hack needed). AN-19 will use `React.lazy()` on `ExhibitionCanvas` and `ExhibitionEntranceSVG` via direct subpath imports (documented in `index.ts`) so returning visitors, internal routes, reduced-motion users, and SVG fallbacks never download Three.js eagerly.
- **No external runtime assets:** Zero GLTF/GLB models, zero HDRIs, zero image textures, zero base64 asset collections.

## 3. WebGL Renderer Optimization Applied (`ExhibitionCanvas.tsx`)

- **Added `stencil: false`:** Zero stencil masks, portals, or decals exist anywhere in the scene — lowers mobile GPU framebuffer memory footprint cleanly.
- **Explicit `preserveDrawingBuffer: false`:** Allows optimal swap-chain buffering.
- **Retained `alpha: false` & `frameloop="demand"`:** Zero idle GPU frames when animation is paused or completed.
- **Clamped DPR (`ADAPTIVE_DPR_RANGES`):** `HIGH: [1.0, 1.75]`, `BALANCED: [1.0, 1.5]`, `LOW: [0.75, 1.0]`.

## 4. Geometry, Material & Lighting Audit

- **Single `useFrame` hook** in the entire exhibition tree (`ExhibitionScene.tsx:285`, fires once then latches `firstFrameFiredRef.current = true`).
- **Scratch math reuse verified:** `blueprintTimeline.ts` and `roboticAssemblyTimeline.ts` reuse module/closure `Vector3`/`Quaternion` instances (zero per-frame allocations).
- **Shared memoized materials verified** across `ScientificExhibits.tsx`, `ExhibitionStalls.tsx`, `RoboticAssembly.tsx`, `BoothFoundations.tsx`, `ExhibitionFloor.tsx`, and `ExhibitionLighting.tsx` — zero per-render material creation.
- **Lighting & shadow tiers verified (`config/lightingConfig.ts`):**
  - `HIGH`: `2048px` shadow map + key/rim + aisle point light + gateway point light + emissive booth strips.
  - `BALANCED`: `1024px` shadow map + key/rim + gateway point light + emissive strips (aisle point light disabled).
  - `LOW`: **0 shadows, 0 point lights, 0 strips** (ambient + hemisphere + key/rim only).
- **Geometry merging / instancing decision:** Not applied prematurely — individual structural elements participate in independent construction assembly timelines over ~4s and are unmounted at settlement, so runtime merge overhead is unjustified.

## 5. GSAP & DOM Transition Optimization

- Single authoritative `MasterEntranceTimeline` drives all stages via normalized `[0..1]` proxies + detached external slots (`tl.remove()` before `tl.kill()`).
- Zero per-frame React state updates for animation progress.
- `EntranceBranding` and `ArchitecturalMask` animate strictly GPU-composited `transform` and `opacity` — zero blur filters, backdrop filters, or layout-thrashing properties.

## 6. SVG Fallback Optimization

- Pure procedural vector polygons with zero SVG blur/displacement filters and zero embedded raster images.
- Single `<svg>` element with `data-svg-*` elements queried once at initialization.
- Independent zero-Three.js runtime (`~2.60s` provisional brisk sequence).

## 7. DEV-Only WebGL Diagnostics Added (`scene/DevRendererStats.tsx`)

Added a strictly `import.meta.env.DEV`-gated headless probe reading **real** `gl.info.render` (`calls`, `triangles`, `lines`, `points`) and `gl.info.memory` (`geometries`, `textures`) at `>= 650ms` throttled intervals (zero per-frame React churn), displayed in `/style-guide` (`EnvironmentPreview.tsx`). Never mounted in production.

## 8. Post-Entrance Idle State, Visibility & Core Web Vitals

- **Post-entrance:** All timers, GSAP timelines, `inert` marks, scroll locks, and event listeners clean up on terminal state; AN-19 unmounts `<ExhibitionCanvas>` completely after doors seal at `3.73s` (`onCanvasConcealedChange(true)`).
- **Core Web Vitals targets (field reference only — NOT measured in prod):**
  - `LCP <= 2.5s`: Non-blocking eager hero photo (`fetchPriority="high"`) and lazy-loaded entrance chunks protect LCP.
  - `INP <= 200ms`: Immediate `Skip intro`, zero long main-thread merges, zero per-frame React updates.
  - `CLS <= 0.1`: Fixed `z-[var(--z-entrance)]` overlay never shifts document layout.
- **Time budgets retained (provisional pending physical-device AN-20 profiling):** `750ms` init, `5200ms` total 3D deadline, `3400ms` total SVG deadline.

## 9. Comparison Matrix

| Metric | Before AN-18 | After AN-18 | Method | Status |
|---|---|---|---|---|
| `stencil` buffer | Default (`true`) | Explicit `false` | Static code | OPTIMIZED |
| `preserveDrawingBuffer` | Default (`false`) | Explicit `false` | Static code | VERIFIED |
| Runtime `gl.info` probe | None | `DevRendererStats` (`DEV` only, throttled `650ms`) | Static code | ADDED |
| Eager `useFrame` loops | 1 (latched first-frame only) | 1 (latched first-frame only) | Static audit | VERIFIED |
| Point lights (`LOW` tier) | 0 | 0 | Static audit | VERIFIED |
| Dynamic shadows (`LOW` tier) | Disabled | Disabled | Static audit | VERIFIED |
| Subpath lazy-import guidance | Partial | Documented in `index.ts` | Static audit | VERIFIED |
| Live FPS / GPU / Draw calls | NOT MEASURED | NOT MEASURED | Webview disconnected | NOT TESTED |
| Physical mobile profiling | NOT MEASURED | NOT MEASURED | Unavailable | NOT TESTED |
| Production bundle sizes | NOT MEASURED | NOT MEASURED | Build reserved for AN-20 | NOT TESTED |

## 10. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/scene/DevRendererStats.tsx`
  - `docs/exhibition-entrance/AN-18-PERFORMANCE.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
  - `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 11. Known Limitations & AN-19 Readiness

- Live draw-call/triangle capture, physical mobile profiling, Lighthouse runs, and real Vite chunk sizes are pending interactive browser review and AN-20 production build.
- **AN-19 Readiness:** **READY FOR AN-19** (Production Integration, Safe Feature Wiring & Rollout into `RouteTransitionProvider`).
