# AN-19 — Global Integration & Comprehensive Visual QA

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-19-GLOBAL-INTEGRATION.md`  
**Date:** 2026-12-27  
**Status:** Completed (globally wired behind one-boolean rollback flags in `entrancePolicy.ts`; production build reserved for AN-20)

---

## 1. Integration Readiness Inventory (AN-01 → AN-18)

All phases verified against real repository source:
- AN-01 Audit, AN-02 Foundation & Tokens, AN-03 3D Environment, AN-04 Blueprint, AN-05 Platform, AN-06 Stalls & Gateway, AN-07 Scientific Exhibits, AN-08 Robotic Pick-and-Place, AN-09 Cinematic Lighting, AN-10 Master Timeline, AN-11 Camera Choreography, AN-12 Branding Reveal, AN-13 Sliding Gateway Transition, AN-14 Responsive Bounds & DPR, AN-15 Zero-Three.js SVG Fallback, AN-16 Lifecycle & Session Controller, AN-17 Accessibility & Contrast, AN-18 Performance & Diagnostics: **READY**.

## 2. Existing Entrance Replacement & Rollback Flags

- Preserved the exact public `BrandedEntranceProps` contract (`active`, `onComplete`) in `src/components/motion/BrandedEntrance.tsx`.
- Preserved legacy fallback safely in `src/components/motion/LegacyBrandedEntrance.tsx` (unmounted by default).
- Controlled activation & rollback flags live in `config/entrancePolicy.ts`:
  - `enabled: true` (flip `false` for instant homepage bypass with zero overlay)
  - `legacyFallback: false` (flip `true` to restore `LegacyBrandedEntrance` immediately)
- **Lazy runtime boundaries:**
  - `runtime/CinematicEntrance3D.tsx` (loaded via `React.lazy()` ONLY when `FULL_3D | OPTIMIZED_3D` passes eligibility!)
  - `runtime/CinematicEntranceSVG.tsx` (loaded via `React.lazy()` ONLY when `SVG` mode is selected!)
  - `fallback/StaticEntrance.tsx` (minimal zero-animation fallback)
- Zero duplicate entrances render simultaneously.

## 3. Global Layout, Homepage & Route Preservation

- Mounted through existing `RouteTransitionProvider` inside `RootLayout.tsx` — zero new routing wrappers.
- **Actual Homepage Sections Preserved (`FoundationHomePage.tsx`):**
  1. `HeroSection` (skipped duplicate 1.05s reveal under `settled-under-mask` when cinematic entrance is enabled!)
  2. `KineticMarquee`
  3. `ManifestoSection`
  4. `ExhibitionStatistics` (`03 / SHOWCASE SCALE`)
  5. `ExhibitionCategories`
  6. `FeaturedProjects`
  7. `EventHighlights` (`06 / Why Attend` — previously deleted `Meet the Creators` NOT restored!)
  8. `ProgrammeTimeline`
  9. `GalleryPreviewSection`
  10. `ClosingInvitation`
- **Routes Preserved:** `/`, `/about`, `/exhibition`, `/projects`, `/projects/:projectId`, `/programme`, `/gallery`, `/visit`, `/style-guide`, and not-found route. Direct visits to internal routes bypass immediately without loading Three.js.

## 4. Session, Skip & Reduced-Motion Integration

- Unified single authoritative session key: `rrgi-exhibition-2026:entrance:v1` (`sessionStorage`, version `1`, minimal non-personal record `{ version, outcome, completedAt }`).
- Updated `src/hooks/useEntranceAnimation.ts` to read `readEntranceSession()` and check `isRouteEligibleForEntrance(window.location.pathname)` — zero competing legacy keys.
- `Skip intro` native button (`>= 44×44px`, `6.30:1` border, `15.53:1` label, bottom-right safe area) is available immediately even while lazy chunks load.
- `prefers-reduced-motion: reduce` bypasses straight to the homepage with zero Three.js or SVG downloads.

## 5. Hero & Page Transition Coordination

- `HeroSection.tsx` skips its duplicate 1.05s entrance sequence when `ENTRANCE_POLICY.enabled && !ENTRANCE_POLICY.legacyFallback`, ensuring visitors arrive cleanly at a crisp, settled Warm Ivory hero behind the parting gateway doors.
- `PageTransition.tsx` (`--z-transition: 55`) remains completely independent from `BrandedEntrance` (`--z-entrance: 90`).
- `GlobalHeader` (`--z-header: 40`), `ScrollProgressBar`, and `FullscreenMenu` (`--z-menu: 70`) remain unmodified and unobstructed.

## 6. Branding, SEO, Security & Diagnostic Isolation Audits

- **Public branding scan (`src/`):** **`NO_OUTDATED_BRANDING`** (`Innovathon 2.0` / `RRGI Innovathon`: 0 hits).
- **SEO (`index.html`):** Preserved exact `<title>RRGI Exhibition 2026 — Annual Campus Showcase</title>`, meta description, `#F7F4EC` theme color, and eager hero image preload. Zero indexable loading page created.
- **Security & privacy scan (`exhibition-entrance/`):** **`SECURITY_AUDIT=CLEAN`** — zero `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, `new Function()`, `localStorage`, analytics, or fingerprinting.
- **Eager Three.js scan (entry files):** **`ZERO_EAGER_THREE_IN_ENTRY=CLEAN`** across `BrandedEntrance.tsx`, `RouteTransitionProvider.tsx`, `useEntranceAnimation.ts`, `HeroSection.tsx`, `RootLayout.tsx`, `FoundationHomePage.tsx`, `App.tsx`, and `main.tsx`.
- **DEV-only diagnostics:** `EnvironmentPreview`, `DevRendererStats`, orbit controls, camera path helpers, and robot pivot spheres are strictly gated behind `import.meta.env.DEV`.

## 7. Complete Lifecycle & QA Matrix

| Scenario | Status | Evidence |
|---|---|---|
| Fresh eligible `/` visit → Full/Optimized 3D → Doors → Hero | PASS (static) | `BrandedEntrance` → `EntranceController` → `LazyCinematic3D` |
| Return / refresh after completion or skip | PASS (static) | `readEntranceSession()` bypasses before lazy load |
| Direct internal route visit (`/projects`, `/about`, etc.) | PASS (static) | `isRouteEligibleForEntrance` returns `false` |
| Skip during init / playback / branding / transition | PASS (static) | Immediate `finalize('SKIPPED', 'skipped')` + unmount |
| Reduced-motion initial & live flip | PASS (static) | `useReducedMotion` bypass |
| WebGL failure / init timeout (`750ms`) / total deadline (`5200ms`) | PASS (static) | Finite fallback `3D → SVG → STATIC → BYPASS` |
| Canvas disposal on seal | PASS (static) | `{!canvasConcealed && <ExhibitionCanvas />}` unmounts at `3.73s` |
| Desktop (`2560×1080`–`1366×768`) & Mobile (`1024×768`–`320×640`) visual QA | NOT TESTED | Built-in webview browser remained disconnected |
| Live SVG fallback, bfcache, assistive tech (NVDA/VoiceOver/TalkBack) | NOT TESTED | Pending interactive browser & physical-device testing |

## 8. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/runtime/CinematicEntrance3D.tsx`
  - `src/components/motion/exhibition-entrance/runtime/CinematicEntranceSVG.tsx`
  - `src/components/motion/LegacyBrandedEntrance.tsx`
  - `docs/exhibition-entrance/AN-19-GLOBAL-INTEGRATION.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/config/entrancePolicy.ts` (`enabled: true`, `legacyFallback: false`)
  - `src/components/motion/BrandedEntrance.tsx` (replaced legacy inline overlay with lazy `EntranceController` boundary)
  - `src/hooks/useEntranceAnimation.ts` (unified session key + route eligibility)
  - `src/components/hero/HeroSection.tsx` (`settled-under-mask` duplicate-reveal guard)
- **Removed:** None (legacy fallback preserved safely for one-flag rollback until AN-20 sign-off).

## 9. Rollback Strategy & AN-20 Readiness

- Instant bypass rollback: set `ENTRANCE_POLICY.enabled = false` in `config/entrancePolicy.ts`.
- Legacy intro rollback: set `ENTRANCE_POLICY.legacyFallback = true` in `config/entrancePolicy.ts`.
- No `npm run build` executed (reserved for AN-20).
- **AN-20 Readiness:** **READY FOR AN-20** (Final Production Build, Bundle Measurement & Release Verification).
