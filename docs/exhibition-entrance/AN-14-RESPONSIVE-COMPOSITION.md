# AN-14 — Responsive 3D Composition & Adaptive Layout

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-14-RESPONSIVE-COMPOSITION.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Responsive Architecture

Maintains **one coherent exhibition world** (same platform, booths A–F, walkway, scientific exhibits, robotic pick-and-place, and gateway) while adapting framing, camera travel amplitude, vertical target bias, typography, DPR caps, lighting, and optional decorative details across viewport classes.

New modules:
- `config/responsiveConfig.ts` — 7 viewport profiles, 11 test presets, provisional DPR caps, `resolveViewportProfileId`, `resolveAdaptiveDpr`.
- `utils/sceneBounds.ts` — cached configuration-derived `completed` and `animatedEnvelope` bounding boxes (zero per-frame `Box3` traversal).
- `utils/cameraFit.ts` — aspect- and safe-area-aware orthographic fitting (`fitOrthographicCameraToBounds`).
- `hooks/useViewportDimensions.ts` — single rAF-throttled `resize` + `orientationchange` hook (no duplicate global resize listeners).
- `hooks/useResponsiveScene.ts` — unified viewport/bounds/fit/DPR hook + explicit **AN-15 SVG fallback decision contract** (`getFallbackDecision`).

## 2. Supported Viewport Matrix

Representative test presets in `RESPONSIVE_TEST_VIEWPORTS`:
- Ultrawide Desktop: `2560 × 1080`
- Large Desktop: `1920 × 1080`
- Standard Laptop: `1440 × 900`
- Compact Laptop: `1366 × 768`
- Landscape Tablet: `1024 × 768`
- Portrait Tablet: `768 × 1024`
- Large Mobile: `430 × 932`
- Standard Mobile: `390 × 844`
- Compact Mobile: `360 × 800`
- Narrow Mobile: `320 × 640`
- Mobile Landscape: `844 × 390`

## 3. Scene Bounds & Camera Fitting

`getExhibitionBounds()` precomputes exact world bounds from `SCENE_DIMENSIONS`, `STALL_CONFIG`, `ROBOT_DIMENSIONS`, and `ROBOT_PLACEMENT_CONFIG`:
- Accounts for platform plinth, rear booth height, entrance gateway beam, robotic arm reach, and animated overhead frame/gateway drop margins.
- `fitOrthographicCameraToBounds()` reserves explicit `topSafeReserve` (for `RRGI EXHIBITION 2026`) and `bottomSafeReserve` (for future skip control) before clamping zoom inside each profile's `[minZoom, maxZoom]`.
- `utils/renderingUtils.ts`'s `computeIsometricOrthoZoom()` delegates straight to `fitOrthographicCameraToBounds()` so `SceneCamera` and `CinematicCameraRig` stay 100% unified.

## 4. Composition by Device Class

| Profile | Safe Margin | Travel Scale | Target Bias Y | Top / Bottom Reserve | Zoom Range |
|---|---|---|---|---|---|
| `ultrawide` | `0.72` | `1.00` | `+0.12` | `0.18 / 0.08` | `28–82` |
| `desktop` | `0.74` | `1.00` | `+0.12` | `0.18 / 0.08` | `26–78` |
| `laptop` | `0.73` | `0.92` | `+0.16` | `0.20 / 0.09` | `24–68` |
| `tablet-landscape` | `0.76` | `0.85` | `+0.18` | `0.20 / 0.09` | `22–60` |
| `tablet-portrait` | `0.82` | `0.70` | `+0.28` | `0.22 / 0.11` | `20–58` |
| `mobile-landscape` | `0.68` | `0.55` | `+0.12` | `0.24 / 0.12` | `16–44` |
| `mobile-portrait` | `0.86` | `0.48` | `+0.36` | `0.24 / 0.13` | `16–42` |

- **Portrait Mobile Decision:** Keeps the miniature pavilion centered below the stacked `RRGI` / `EXHIBITION` / hairline + `2026` wordmark and above the bottom safe-area skip zone (`bottomSafeReserve: 0.13`), shifting target `+0.36` on Y and damping lateral camera drift (`0.48`) so the robotic pick-and-place remains clearly readable.

## 5. Typography & Safe-Area Refinement

Updated `ui/EntranceBranding.tsx`:
- Uses `env(safe-area-inset-top)`, `env(safe-area-inset-left)`, and `env(safe-area-inset-right)` via `max(...)` with fluid `clamp()` fallbacks.
- Lowered narrow-mobile wordmark floor from `1.45rem` → `1.2rem` so `EXHIBITION` fits cleanly on `320px` screens without clipping or accidental extra lines.
- Preserves exact official event name **`RRGI EXHIBITION 2026`** with zero duplicate text nodes.

## 6. Adaptive DPR & Quality Stability

Provisional DPR clamps (`ADAPTIVE_DPR_RANGES` synced with `QUALITY_PROFILES`):
- `HIGH`: **`[1.0, 1.75]`** (previously `2.0`)
- `BALANCED`: **`[1.0, 1.5]`**
- `LOW`: **`[0.75, 1.0]`** (previously `1.15`)

Decision: **Initial capability-based selection without runtime oscillation.** Because the entrance runs ~4 seconds, switching rendering tiers mid-assembly would create jarring shadow/detail pops and hurt consistency more than it helps.

## 7. Resize & Orientation Handling

- `CinematicCameraRig.tsx` now runs `controllerRef.current?.refreshFraming()` on `size.width`/`size.height` updates, recalculating orthographic zoom and vertical target bias **without destroying the WebGL renderer or restarting the GSAP timeline**.
- `ArchitecturalMask` uses `inset-0` and `w-[calc(50%+1px)]` to stay gap-free across any resize or orientation change.
- Native mobile touch/zoom gestures stay unobstructed (`pointer-events-none` whenever dev orbit is off).

## 8. Geometry & Lighting Simplification Across Profiles

Existing tier matrices remain preserved and aligned:
- `HIGH`: Full shadows (`2048`), canopy slats, side fins, mechanical covers, joint caps, all accents.
- `BALANCED`: Reduced shadows (`1024`), simplified robotic covers, full exhibit identities.
- `LOW`: Dynamic shadows disabled, decorative counters/slats/fins omitted, primary silhouettes, robotic arm, walkway, gateway, and brand palette preserved.

## 9. AN-15 SVG Fallback Contract

`getFallbackDecision(capability, userSimplified)` in `hooks/useResponsiveScene.ts` returns:
- `{ shouldUseFallback: true, fallbackTier: 'STATIC', reason: 'reduced-motion' }`
- `{ shouldUseFallback: true, fallbackTier: 'SVG', reason: 'low-capability-device' }`
- `{ shouldUseFallback: true, fallbackTier: 'SVG', reason: 'webgl-unavailable' }`
- `{ shouldUseFallback: false, fallbackTier: null, reason: 'none' }`

Allows AN-15 to render a lightweight SVG entrance without initializing WebGL. SVG artwork itself is deferred to AN-15.

## 10. Verification Matrices

### Visual Matrix (Static Code & Preset Inspection)
*Built-in webview browser remained disconnected; no live WebGL or physical-device screenshot verification is claimed.*

| Viewport | Profile Classified | Bounds / Fit Logic | Live Visual Screenshot |
|---|---|---|---|
| `2560×1080` | `ultrawide` | PASS (computed & clamped `<= 82`) | NOT TESTED |
| `1920×1080` | `desktop` | PASS | NOT TESTED |
| `1440×900` | `laptop` | PASS | NOT TESTED |
| `1366×768` | `laptop` | PASS (short-height margin) | NOT TESTED |
| `1024×768` | `tablet-landscape` | PASS | NOT TESTED |
| `768×1024` | `tablet-portrait` | PASS (`+0.28` target bias) | NOT TESTED |
| `430×932` | `mobile-portrait` | PASS (`+0.36` target bias) | NOT TESTED |
| `390×844` | `mobile-portrait` | PASS | NOT TESTED |
| `360×800` | `mobile-portrait` | PASS | NOT TESTED |
| `320×640` | `mobile-portrait` | PASS (`1.2rem` min font) | NOT TESTED |
| `844×390` | `mobile-landscape` | PASS (`0.55` travel damp) | NOT TESTED |

### Performance Matrix
- **Physical mobile devices:** NOT TESTED (development machine only).
- **Static & type verification:** `npm run typecheck` and `npx eslint src/components/motion/exhibition-entrance` reported in final summary.
- **Cross-browser (Chrome Android / iOS Safari / Firefox):** NOT TESTED in this session; CSS `env(safe-area-inset-*)`, `clamp()`, `translate3d`, and WebGL capability checks are standards-compliant.

## 11. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/config/responsiveConfig.ts`
  - `src/components/motion/exhibition-entrance/utils/sceneBounds.ts`
  - `src/components/motion/exhibition-entrance/utils/cameraFit.ts`
  - `src/components/motion/exhibition-entrance/hooks/useViewportDimensions.ts`
  - `src/components/motion/exhibition-entrance/hooks/useResponsiveScene.ts`
  - `docs/exhibition-entrance/AN-14-RESPONSIVE-COMPOSITION.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/config/entranceConfig.ts`
  - `src/components/motion/exhibition-entrance/utils/renderingUtils.ts`
  - `src/components/motion/exhibition-entrance/animation/cameraTimeline.ts`
  - `src/components/motion/exhibition-entrance/scene/camera/CinematicCameraRig.tsx`
  - `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
  - `src/components/motion/exhibition-entrance/ui/EntranceBranding.tsx`
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 12. Known Limitations & AN-15 Readiness

- Live physical-device testing and cross-browser screenshots remain pending interactive review via `/style-guide`.
- No `npm run build` executed (reserved for AN-20).
- **AN-15 Readiness:** **READY FOR AN-15** (Lightweight SVG Isometric Exhibition Fallback consuming `getFallbackDecision()`).
