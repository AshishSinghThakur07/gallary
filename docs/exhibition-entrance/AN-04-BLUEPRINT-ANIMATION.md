# AN-04 — Engineering Blueprint Animation

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-04-BLUEPRINT-ANIMATION.md`  
**Date:** 2026-12-27  
**Status:** Completed (integrated into dev-only `/style-guide` preview; public `BrandedEntrance.tsx` untouched)

---

## 1. Blueprint Architecture

```text
BlueprintScene (coordinates single GSAP BlueprintAnimationController)
├── BlueprintGrid          # Finite major/minor drafting grid (y = 0.006 / 0.008)
├── BlueprintWalkway       # Central circulation aisle rails & alignment ticks (y = 0.012)
├── BlueprintBoothLayout   # Booths A–F outer & inner exhibit inset outlines (y = 0.016 / 0.017)
├── BlueprintMarkers       # Corner L-brackets & booth-center crosshairs (y = 0.018)
└── BlueprintOutline       # Continuous Signature Orange perimeter + plotter drawing head (y = 0.022 / 0.065)
```

Shared config & builders:
- `config/blueprintConfig.ts` — timings, stacked Y offsets (zero z-fighting), opacity hierarchy, and quality-tier detail flags.
- `utils/blueprintGeometry.ts` — pure Three.js `BufferGeometry` generators derived strictly from `SCENE_DIMENSIONS` & `BOOTH_CONFIGS` (zero duplicated booth coordinates).
- `animation/blueprintTimeline.ts` — composable GSAP timeline driving `BufferGeometry.setDrawRange()` and material opacities directly via mutable refs (zero React frame rerenders).

## 2. Geometry & Line Drawing Approach

- **Perimeter (`buildExhibitionPerimeter`):** Continuous polyline starting at the right edge of the front entrance opening (`entranceOpeningWidth: 2.8`), tracing around the `13.6 × 9.6` platform perimeter, and terminating at the left entrance edge. Subdivided at `0.25` unit intervals so `setDrawRange()` and the drawing head advance smoothly with no jumps or disconnected corners.
- **Plotter Drawing Head (`BlueprintOutline`):** Small Signature Orange `OctahedronGeometry` (`r = 0.11`, unlit, `toneMapped: false`) updated via binary-search cumulative arc-length sampling (`samplePolylineAtProgress`) into a preallocated scratch `THREE.Vector3` (zero GC churn per frame). Fades out automatically at completion.
- **Booths A–F (`buildBoothLineGeometry`):** Built directly from `BOOTH_CONFIGS`, uniformly subdivided (`8` steps per edge) with optional inner exhibit placement inset (`0.26`). Zero booth numbers or decorative microtext.
- **Walkway (`buildWalkwayGeometries`):** Central aisle rails (`mainAisleWidth: 2.8`) plus entrance throat connectors and restrained centerline ticks (`HIGH` profile).
- **Construction Markers (`buildConstructionMarkersGeometry`):** 4 outer corner L-brackets (`0.45` arm length) + 6 booth-center crosshairs (`0.16` radius).

## 3. Stacked Elevations & Line Material System

Stacked millimeter-scale Y offsets prevent z-fighting from the isometric camera:
`minorGrid: 0.006` → `majorGrid: 0.008` → `walkway: 0.012` → `booths: 0.016` → `markers: 0.018` → `perimeter: 0.022` → `drawingHead: 0.065`.

All line materials use `LineBasicMaterial` (unlit, `depthWrite: false`, `transparent: true`) reusing `ENTRANCE_COLOR_TOKENS` (`#F7F4EC` Warm Ivory & `#FF8500` Signature Orange). Standard WebGL line widths (`1px`) are respected across platforms without assuming thick line support.

## 4. GSAP Timeline (`0.00–0.50s` stage budget)

| Sub-stage | Window | Easing |
|---|---|---|
| Drafting grid emergence | `0.00–0.08s` | `sine.inOut` |
| Perimeter drawing + plotter head | `0.05–0.24s` | `none` (constant plotter speed) |
| Staggered Booth A–F footprints | `0.14–0.38s` (`stagger: 0.028s`) | `power2.out` |
| Central walkway formation | `0.23–0.40s` | `power2.out` |
| Corner & center alignment markers | `0.30–0.45s` | `sine.inOut` |
| Active → settled guide opacity | `0.42–0.50s` | `power2.out` |

## 5. Quality Profile Behavior (`BLUEPRINT_QUALITY_DETAILS`)

- **HIGH:** Minor + major grid (`2` minor divisions/major), booth inner insets, walkway ticks, corner/center markers, drawing head.
- **BALANCED:** Major + simplified minor grid (`1` division), booth inner insets, markers, drawing head; walkway ticks hidden.
- **LOW:** Major grid, perimeter, booth outer outlines, walkway rails, drawing head; minor grid, inner insets, ticks, and markers omitted.

## 6. Platform Handoff Contract (AN-05)

`BlueprintScene` exposes `BlueprintHandoffHandle`:
- `play(timeScale?)`, `pause()`, `reset()`, `seek(normalizedProgress)`, `completeImmediately()`, `cancel()`
- `fadeForPlatformHandoff(durationSec?)` — smoothly attenuates settled lines (`handoffFade: 0.14`, grid `0.45`) so the emerging AN-05 platform integrates cleanly beneath/over the blueprint without harsh intersections.

## 7. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/config/blueprintConfig.ts`
- `src/components/motion/exhibition-entrance/utils/blueprintGeometry.ts`
- `src/components/motion/exhibition-entrance/animation/blueprintTimeline.ts`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintGrid.tsx`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintOutline.tsx`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintBoothLayout.tsx`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintWalkway.tsx`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintMarkers.tsx`
- `src/components/motion/exhibition-entrance/scene/blueprint/BlueprintScene.tsx`
- `docs/exhibition-entrance/AN-04-BLUEPRINT-ANIMATION.md`

**Modified:**
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx` (optional blueprint props)
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx` (forwarded blueprint props)
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx` (playback toolbar: Play/Replay, Complete, Empty/Reset, Test AN-05 Fade, Slow `0.22×`)
- `src/components/motion/exhibition-entrance/index.ts` (exports)

## 8. Verification & Limitations

- TypeScript & targeted ESLint results reported in the final response.
- **No production build (`npm run build`) executed** per AN-04 policy.
- Live WebGL visual inspection available at **`http://localhost:5173/style-guide`** (scroll to bottom — DEV only). Built-in webview browser remained disconnected from the earlier restart, so no visual screenshot claim is made.
- Provisional values: `entranceOpeningWidth: 2.8`, `devSlowTimeScale: 0.22`, and stacked Y offsets / opacity targets pending final lighting integration in AN-09.

## 9. Readiness for AN-05

**Status:** **READY FOR AN-05** (Raised Exhibition Platform assembly using `fadeForPlatformHandoff()`).
