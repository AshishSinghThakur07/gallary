# AN-13 — Seamless Cinematic Homepage Transition

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-13-HOMEPAGE-TRANSITION.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only inspector on `/style-guide`; public `BrandedEntrance.tsx` & homepage untouched)

---

## 1. Selected Cinematic Transition Approach

**Hybrid sliding-gateway architectural transition** (`sliding-gateway-panels`):
1. Forward orthographic camera approaches the Entrance Gateway (`AN-11` Shot 05, `z = 11.4`).
2. AN-12 wordmark (`RRGI EXHIBITION 2026`) performs a restrained upward exit (`opacity: 1 → 0`, `yPercent: 0 → -14`).
3. Two matched full-height Deep Navy (`#101B35`) sliding door panels meet at center with a razor-thin Signature Orange (`#FF8500`) architectural seam line.
4. At full seal (`0.23s` local / `3.73s` master), the WebGL canvas is concealed cleanly (`onCanvasConcealedChange(true)`).
5. The two panels part symmetrically outward (`xPercent: 0 → ±100`), revealing the **Warm Ivory (`#F7F4EC`)** homepage beneath them.
6. The mask fades (`0.42–0.50s`) and relinquishes all interaction.

No literal 3D-to-DOM morph, no iris wipe, no blur, no liquid/glitch effects.

## 2. Existing Homepage Integration (Inspected)

- **`src/pages/FoundationHomePage.tsx`:** Real homepage starts with `<HeroSection />` followed by `<KineticMarquee />`, `<ManifestoSection />`, etc.
- **`src/components/hero/HeroSection.tsx`:** Real background is **Warm Ivory (`#F7F4EC`, `data-surface="ivory"`, `surface-paper`)**. Uses inline `RRGI EXHIBITION 2026` wordmark bar, oversized 3-line `<h1>` (`#hero-headline`), eager `4/5` portrait photo (`fetchPriority="high"`), and waits on `hasEntranceSettled` from `useRouteTransition()`.
- **`src/layouts/RootLayout.tsx`:** Wraps `<GlobalHeader />` (fixed opaque Warm Ivory, `--z-header: 40`, constant flow spacer for zero CLS), `<main id="main-content">`, and `<footer />` inside `<RouteTransitionProvider />`.

## 3. Architectural Masking (`transition/ArchitecturalMask.tsx`)

- Single cohesive masking technique: two `w-[calc(50%+1px)]` Deep Navy panels (1px overlap prevents subpixel center gap across DPRs) + one `1.5px` Signature Orange vertical datum line.
- GPU-composited properties only (`transform: translate3d / xPercent`, `scaleY`, `opacity`).
- Responsive edge-to-edge coverage on wide desktop, laptop, tablet, portrait mobile, and narrow mobile with zero 16:9 assumptions.

## 4. Camera Synchronization (`animation/homepageTransitionTimeline.ts`)

Synchronized directly through `MasterEntranceTimeline.transitionSlot` (`3.50–4.00s`, labels `transition:start`, `transition:complete`, `entrance:complete`):

| Beat | Local | Master | Behavior | Easing |
|---|---|---|---|---|
| Branding exit + approach | `0.00–0.16s` | `3.50–3.66s` | Wordmark lifts `-14%` & fades while Shot 05 approaches gateway | `power2.out` |
| Panels close | `0.08–0.23s` | `3.58–3.73s` | Deep Navy doors slide inward (`±100% → 0%`), seam draws `scaleY: 0 → 1` | `power2.inOut` |
| Canvas concealed | `0.23s` | `3.73s` | Deterministic `onCanvasConcealedChange(true)` callback | — |
| Panels open (reveal) | `0.24–0.46s` | `3.74–3.96s` | Seam fades; doors part outward (`0% → ±100%`) over Warm Ivory | `power3.inOut` |
| Settle & hide | `0.42–0.50s` | `3.92–4.00s` | Root mask fades `opacity: 1 → 0`, `visibility: hidden` | `sine.out` |

## 5. Branding Exit

Integrates directly with AN-12's `BrandingHandoffHandle` DOM refs (`rootRef`, `wordmarkRef`, `accentRef`). The official event name `RRGI EXHIBITION 2026` clears cleanly before the Warm Ivory hero appears, avoiding competing simultaneous headings.

## 6. Homepage Readiness Contract (`hooks/useHomepageReadiness.ts`)

Lightweight, non-blocking DOM probe checking `#main-content`, `<header>`, `[aria-labelledby="hero-headline"]` / `#hero-headline`, and computed surface background. Capped by `homepageReadinessTimeoutMs = 650ms`. Never waits for gallery images, analytics, or secondary sections.

## 7. Hero Animation Coordination

- **Selected strategy:** `settled-under-mask` (`TRANSITION_CONFIG.heroStrategy`).
- Preserves `HeroSection.tsx` completely unmodified during AN-13 and defines the handoff contract so AN-19 integration avoids forcing visitors to watch two consecutive full entrance sequences (a 4.0s assembly followed by a second 1.05s hero entrance).

## 8. Header, Navigation & Route Transition Isolation

- `GlobalHeader` (`--z-header: 40`), `ScrollProgressBar`, and `FullscreenMenu` (`--z-menu: 70`) remain unmodified and cleanly underneath `--z-entrance: 90`.
- `PageTransition` (`--z-transition: 55`) remains completely independent — only runs on subsequent `pathname` changes and never replays the exhibition assembly.

## 9. Overlay Layering (`TRANSITION_CONFIG.layers`)

Inside `--z-entrance: 90` (strictly below `--z-skip-link: 100`):
1. `canvas: 1` — Three.js `<ExhibitionCanvas>`
2. `branding: 2` — AN-12 `<EntranceBranding>`
3. `mask: 3` — AN-13 `<ArchitecturalMask>`
4. `controls: 4` — Reserved for AN-16 / AN-17 accessible controls

All layers are `pointer-events-none` during transition and relinquished completely at settlement.

## 10. Interaction & Scroll Restoration (`hooks/useEntranceTransition.ts`)

- Saves previous `document.body.style.overflow` only when `lockScroll` is enabled and restores it safely on completion, skip, failure, reduced motion, or unmount.
- Fires completion callback strictly **once** with typed `TransitionCompletionReason`: `'normal' | 'skipped' | 'reduced-motion' | 'initialization-failure' | 'rendering-failure' | 'readiness-timeout'`.
- Zero `localStorage` or `sessionStorage` writes in AN-13 (deferred to AN-16).

## 11. WebGL Resource Cleanup Handoff

- `onCanvasConcealedChange(true)` fires deterministically when the sliding doors seal at `3.73s` (and flips back to `false` when scrubbing backward in dev preview).
- In dev preview, `<ExhibitionCanvas>` hides cleanly (`invisible opacity-0`) so backward scrubbing stays live; in AN-19 production integration, completion unmounts the canvas to release GPU memory completely.

## 12. Failure & Reduced-Motion Handling

- Missing refs, WebGL errors, readiness timeouts, or `Skip Early` immediately reveal the underlying surface, restore scroll/interaction, and emit a typed terminal reason (`'skipped'` / `'rendering-failure'`).
- Reduced motion (`prefers-reduced-motion` or dev override) bypasses sliding panels and camera motion with a crisp `0.12s` opacity fade-out and `'reduced-motion'` completion reason.

## 13. Development Preview (`/style-guide`)

[EnvironmentPreview.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx) renders an isolated `16:9` Warm Ivory backing proxy behind `<ExhibitionCanvas>`, `<EntranceBranding>`, and `<EntranceTransition>`, with controls for:
- `Play Master`, `Pause`, `Resume`, `Complete All`, `Reset`
- `Replay Brand` (`3.00s`), `Replay Transition` (`3.50s`), `Hero + Brand`
- `Skip Early` (`'skipped'`), `Sim Failure` (`'rendering-failure'`)
- `AN-13 Transition`, `AN-12 Brand`, `Tagline`, `Reduced Motion`, `Slow (0.25×)` toggles
- Scrub slider + `TRANSITION` jump button + live `TRANS:<phase> · GL:<LIVE|CONCEALED> · READY:<Y|N> · DONE:<reason>` readout.

## 14. Verification Scenarios (Code-Level)

| Scenario | Status | Notes |
|---|---|---|
| A. Normal master playback (`0 → 4.0s`) | Wired & typechecked | Verified via `MasterEntranceTimeline` + `transitionSlot` |
| B. Immediate completion | Wired & typechecked | `completeImmediately()` sets settled state + hides mask |
| C/D/E. Skip early (blueprint/robotics/branding) | Wired & typechecked | `Skip Early` cancels master, conceals canvas, settles mask |
| F. Rendering failure | Wired & typechecked | `Sim Failure` emits `'rendering-failure'` and reveals backing |
| G. Reduced motion | Wired & typechecked | `0.12s` opacity fade, zero panel travel |
| H. Responsive viewport edges | Structurally verified | `inset-0` + `w-[calc(50%+1px)]` avoids 16:9 assumptions |
| I. Unmount / route cleanup | Verified | `tl.remove()` detaches external slots before `tl.kill()`; scroll restored |
| J. Repeated dev replay | Verified | `reset()` & `Replay Transition` re-initialize `canvasConcealed` & reason |

*Live visual WebGL frame inspection could not be captured automatically because the built-in webview browser remained disconnected; inspect interactively at `http://localhost:5173/style-guide`.*

## 15. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/types/transition.types.ts`
  - `src/components/motion/exhibition-entrance/config/transitionConfig.ts`
  - `src/components/motion/exhibition-entrance/hooks/useHomepageReadiness.ts`
  - `src/components/motion/exhibition-entrance/hooks/useEntranceTransition.ts`
  - `src/components/motion/exhibition-entrance/animation/homepageTransitionTimeline.ts`
  - `src/components/motion/exhibition-entrance/transition/ArchitecturalMask.tsx`
  - `src/components/motion/exhibition-entrance/transition/EntranceTransition.tsx`
  - `docs/exhibition-entrance/AN-13-HOMEPAGE-TRANSITION.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/animation/masterEntranceTimeline.ts`
  - `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
  - `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 16. Known Limitations & AN-14 Readiness

- Public `BrandedEntrance.tsx`, `RouteTransitionProvider.tsx`, `FoundationHomePage.tsx`, `HeroSection.tsx`, `GlobalHeader.tsx`, and `PageTransition.tsx` remain intentionally untouched until AN-19.
- Live WebGL visual timing polish requires interactive browser review on `/style-guide`.
- No `npm run build` executed (reserved for AN-20).
- **AN-14 Readiness:** **READY FOR AN-14** (Responsive & Cross-Device Refinement).
