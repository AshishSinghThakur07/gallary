# AN-15 — Lightweight SVG Exhibition Assembly Fallback

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-15-SVG-FALLBACK.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. SVG Fallback Architecture

Reproduces the entire exhibition assembly narrative without Three.js or WebGL:
- `fallback/config/svgSceneConfig.ts` — Pure TS viewBox (`960×620`), tonal palette, provisional `2.60s` schedule, and renderer mode contract (`FULL_3D | OPTIMIZED_3D | SVG | STATIC | BYPASS`).
- `fallback/utils/isometricProjection.ts` — True 2:1 isometric projection (`projectIso`, `isoPolygon`, `isoPath`, `isoBoxFaces`) mapping exact world `(X, Y, Z)` coordinates from `sceneConfig.ts`.
- `fallback/scene/SVGExhibitionLayers.tsx` — Depth-ordered painter's-order vector layers (grid, blueprint, plinth/deck/walkway, booths A–F, 6 exhibit silhouettes, gateway, robotic arm + single carried CPU chip, lighting accents).
- `fallback/animation/svgEntranceTimeline.ts` — Composable GSAP timeline (`play`, `pause`, `resume`, `reset`, `seek`, `completeImmediately`, `cancel`, `destroy`).
- `fallback/SVGExhibitionScene.tsx` — Responsive decorative `<svg>` wrapper (`aria-hidden="true"`).
- `fallback/ExhibitionEntranceSVG.tsx` — Standalone orchestrator reusing AN-12 `<EntranceBranding />` and AN-13 `<EntranceTransition />`.
- `fallback/StaticEntrance.tsx` — Zero-animation minimal static fallback.

## 2. Independent Runtime Strategy (Zero Three.js)

Verified zero imports from `three`, `@react-three/fiber`, or `@react-three/drei` anywhere inside `src/components/motion/exhibition-entrance/fallback/`. Consumers can lazy-split directly from `./fallback/ExhibitionEntranceSVG` or `./fallback/StaticEntrance` without loading WebGL bundles.

## 3. Isometric Projection & Depth Ordering

- World-space mapping mirrors the primary 3D `[+X, +Y, +Z]` camera:
  - `x = originX + (wx - wz) * 34`
  - `y = originY + (wx + wz) * 17 - wy * 34`
- Strict painter's-order layer stack (no reliance on CSS `z-index` inside SVG):
  1. Drafting grid & animated blueprint (`strokeDashoffset` + orange drawing point)
  2. Lower plinth → Warm Ivory deck → central walkway & threshold accent
  3. Rear booths (A, B, C) & rear exhibits
  4. Robotic pickup station
  5. Front booths (D, E, F — lower height for rear readability) & front exhibits
  6. Main entrance gateway
  7. Signature Orange articulated robotic arm & single carried CPU processor
  8. Lightweight lighting accents (opacity-only, zero blur filters)

## 4. Six Scientific Exhibit Silhouettes

All six match AN-07 without text labels or fabricated claims:
- **Booth A (Robotics):** Base + orange torso + articulated arm + sensor head.
- **Booth B (Renewable Energy):** Wind turbine tower/hub/3 blades + solar panel array.
- **Booth C (Space Technology):** Metallic satellite body + twin angled solar wings + orange feed horn.
- **Booth D (Electronics):** Angled PCB slab + ivory/orange traces + socket receiving the single carried CPU chip.
- **Booth E (Smart Infrastructure):** Twin-pier arch/deck bridge model.
- **Booth F (Computing):** Dual compact server racks with subtle ivory/orange strips.

## 5. Robotic Arm & Object Transfer

Nested SVG `<g>` pivot groups (`robotArmGroup` → `robotForearmGroup`) perform authored deterministic poses (`approach → grip → lift → transfer → place → retract`). A single `carriedCpu` group translates from pickup tray `(-1.45, floorTop, 0.85)` to Booth D PCB socket `(-3.6, floorTop + 0.67, 2.52)` with zero duplicate chip instances.

## 6. Lighting & Depth Without Filters

Directional matte face tones (`top`, `left`, `right`) simulate architectural sunlight natively with crisp SVG polygons. Activation accents use simple opacity transitions — zero animated SVG blur, displacement, or glow filters.

## 7. Shared Branding & Homepage Transition

- Reuses **AN-12 `<EntranceBranding />`** directly for **`RRGI EXHIBITION 2026`** (same self-hosted fonts, masking reveal, safe-area padding, and `aria-hidden="true"` semantics; zero "Fallback" / "Low graphics" badges).
- Reuses **AN-13 `<EntranceTransition />`** sliding gateway panels directly, with clean `tl.add()` / `tl.remove()` lifecycle separation so switching or unmounting never kills sibling timelines.

## 8. Provisional SVG Master Timeline (`~2.60s`)

Brisker than the 4.0s 3D sequence — zero artificial delay:
- `0.00–0.30s` Blueprint drawing
- `0.25–0.60s` Platform emergence
- `0.50–1.00s` Stalls & entrance gateway
- `0.85–1.40s` Scientific exhibits
- `1.10–1.65s` Robotic pick-and-place
- `1.55–1.85s` Lighting activation
- `1.80–2.20s` Shared AN-12 Branding reveal
- `2.15–2.60s` Shared AN-13 Homepage transition

## 9. Static Fallback & Responsive Behavior

- `StaticEntrance.tsx` renders Deep Navy `#101B35`, `RRGI EXHIBITION 2026` wordmark, thin Signature Orange hairline, and an optional static isometric plinth/pavilion silhouette with zero animations or WebGL.
- Responsive `viewBox="0 0 960 620"` with `preserveAspectRatio="xMidYMid meet"` keeps the full pavilion visible across ultrawide, laptop, tablet, mobile, and `320px` narrow mobile.

## 10. Development Preview (`/style-guide`)

`EnvironmentPreview.tsx` now provides a **`3D` | `SVG` | `STATIC`** mode switcher alongside `Play SVG`, `Pause`, `Resume`, `Complete All`, `Reset`, `Slow (0.28×)`, scrub slider, viewport presets, and live `MODE:SVG · <stage> · TRANS:<phase>` status readout.

## 11. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/fallback/config/svgSceneConfig.ts`
  - `src/components/motion/exhibition-entrance/fallback/utils/isometricProjection.ts`
  - `src/components/motion/exhibition-entrance/fallback/scene/SVGExhibitionLayers.tsx`
  - `src/components/motion/exhibition-entrance/fallback/animation/svgEntranceTimeline.ts`
  - `src/components/motion/exhibition-entrance/fallback/SVGExhibitionScene.tsx`
  - `src/components/motion/exhibition-entrance/fallback/ExhibitionEntranceSVG.tsx`
  - `src/components/motion/exhibition-entrance/fallback/StaticEntrance.tsx`
  - `docs/exhibition-entrance/AN-15-SVG-FALLBACK.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 12. Verification, Limitations & AN-16 Readiness

- Lightweight checks (`npm run typecheck`, `npx eslint src/components/motion/exhibition-entrance`, and zero-Three.js import scan inside `fallback/`) reported in the final summary.
- No live SVG screenshot or bundle-size measurement claimed (built-in webview browser remained disconnected; no `npm run build` executed until AN-20).
- **AN-16 Readiness:** **READY FOR AN-16** (Final Loading Policy, Session Persistence, Timeouts & Skip Controls).
