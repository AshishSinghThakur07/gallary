# AN-12 — Premium Branding Reveal & Typography Animation

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-12-BRANDING-REVEAL.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only inspector on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Official Branding Verification

- **Exact Event Name:** `RRGI EXHIBITION 2026` — sourced strictly from `SITE_BRAND.fullName` in `src/config/navigation.ts`.
- **No Outdated Names:** Zero references to `Innovathon`, `2.0`, or invented event names anywhere in AN-12.
- **Verified Optional Tagline:** `Where bold ideas step off the page and into the room.` — reused verbatim from `MENU_EDITORIAL_META.statement` in `src/config/navigation.ts`, hidden by default (`showTagline = false`) so the upper negative space remains serene unless explicitly enabled.

## 2. Screen-Space vs World-Space Decision

**Selected: Accessible HTML screen-space typography** layered above `<ExhibitionCanvas>` inside a shared `relative` container (`pointer-events-none select-none`).
- Renders crisp variable fonts at all DPRs with zero extra Three.js text geometry.
- Keeps typography responsive via fluid `clamp()` sizing without clipping the isometric pavilion.
- Reuses existing self-hosted Fontsource fonts (`Space Grotesk Variable` for wordmark/year, `Fraunces Variable Italic` for optional tagline) loaded in `src/main.tsx`.

## 3. Typography & Visual Accent System

- **Desktop layout (`>= 640px`):** Balanced two-line editorial composition (`RRGI EXHIBITION` on line 1, architectural datum line + tabular `2026` on line 2).
- **Mobile layout (`< 640px`):** Single-DOM responsive stack (`RRGI` / `EXHIBITION` / hairline + `2026`) with zero duplicated text nodes.
- **Palette (strictly from `ENTRANCE_COLOR_TOKENS` / `src/styles/tokens.css`):**
  - Primary wordmark & year: Warm Ivory `#F7F4EC` (`15.8:1` contrast against Deep Navy `#101B35`).
  - Optional tagline: `rgba(247, 244, 236, 0.78)`.
  - Single visual accent (`accentVariant: 'hairline'`): thin `2px` Signature Orange `#FF8500` horizontal architectural hairline (`scaleX: 0 → 1`). Zero glow, zero modal card, zero backdrop blur, zero competing orange text/dots.

## 4. Safe-Area Composition

Aligned with **AN-11 Shot 04 (`heroReveal`, `2.70–3.50s`)**, which intentionally lowers the isometric pavilion in frame to preserve clean Deep Navy negative space across the upper band. The overlay sits inside `pt-[clamp(1.1rem,4.4vh,3.25rem)]` with centered alignment, keeping the robotic arm, scientific exhibits, and pavilion roof unobstructed.

## 5. Choreography & Master Timeline Integration (`config/brandingConfig.ts`, `animation/brandingTimeline.ts`)

Plugged directly into `MasterEntranceTimeline`'s existing `brandingSlot` (`3.00–3.50s`):

| Beat | Local Window | Master Window | Motion | Easing |
|---|---|---|---|---|
| Accent hairline | `0.00–0.14s` | `3.00–3.14s` | `scaleX: 0 → 1` (`transformOrigin: left`) | `power2.out` |
| Primary wordmark (`RRGI`, `EXHIBITION`) | `0.04–0.28s` (+`0.045s` stagger) | `3.04–3.33s` | Masked `yPercent: 112 → 0`, `opacity: 0 → 1` | `power3.out` |
| Tabular year (`2026`) | `0.12–0.36s` | `3.12–3.36s` | Masked `yPercent: 112 → 0`, `opacity: 0 → 1` | `power3.out` |
| Optional tagline | `0.24–0.44s` | `3.24–3.44s` | Masked `yPercent: 85 → 0`, `opacity: 0 → 1` | `power2.out` |
| Settle hold | `0.44–0.50s` | `3.44–3.50s` | Crisp static state (no shimmer/pulse/bounce) | — |

- Uses GPU-composited properties only (`transform`, `opacity`) with `immediateRender: false` for deterministic forward/backward scrubbing.
- `masterEntranceTimeline.dispose()` detaches externally owned `cameraSlot`, `brandingSlot`, and `transitionSlot` timelines via `tl.remove(...)` before calling `tl.kill()`, preventing accidental destruction of live child controllers during dev inspector toggles.
- `resetState()` and `completeAllState()` explicitly sync `stages.brandingSlot?.progress(0 | 1)` for instantaneous resets and jumps.

## 6. Accessibility, Font Guard & Reduced Motion

- **Non-duplicative semantics:** Defaults to `aria-hidden="true"` and `role="presentation"` so it never conflicts with the real homepage `<h1>`. Standalone override `isPrimaryLabel` exposes `role="img" aria-label="RRGI EXHIBITION 2026"`.
- **Non-blocking font guard:** Observes `document.fonts.ready` capped by `ENTRANCE_CONFIG.fontReadyTimeoutMs` (`450ms`) so slow or unavailable fonts never stall the reveal.
- **Reduced motion:** Reuses `src/hooks/useReducedMotion.ts` (plus dev preview override `forceReducedMotion`). Switches to a restrained `0.14s` opacity-only settle with zero vertical masking travel or hairline sweep.

## 7. AN-13 Transition Handoff Contract

`EntranceBranding` exposes `BrandingHandoffHandle`:
- `timeline`, `play`, `pause`, `reset`, `seek`, `completeImmediately`
- `rootRef`, `wordmarkRef`, `accentRef` (ready for AN-13 exit choreography; exit animation intentionally NOT implemented in AN-12).

## 8. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/config/brandingConfig.ts`
  - `src/components/motion/exhibition-entrance/animation/brandingTimeline.ts`
  - `src/components/motion/exhibition-entrance/ui/EntranceBranding.tsx`
  - `docs/exhibition-entrance/AN-12-BRANDING-REVEAL.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/animation/masterEntranceTimeline.ts`
  - `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
  - `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 9. Scope & Verification

- Public `BrandedEntrance.tsx`, homepage sections, navigation, routes, and `src/styles/tokens.css` were **not** modified.
- No production build (`npm run build`) executed (reserved for AN-20).
- TypeScript (`npm run typecheck`) and targeted ESLint (`npx eslint src/components/motion/exhibition-entrance`) results reported in the AN-12 completion summary.
- **AN-13 Readiness:** **READY FOR AN-13** (Homepage Transition & Reveal consuming `CAMERA_TRANSITION_HANDOFF` + `BrandingHandoffHandle`).
