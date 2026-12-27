# AN-17 — Accessibility, Keyboard Navigation & Reduced Motion

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-17-ACCESSIBILITY.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Accessibility Architecture

Targets relevant WCAG 2.2 Level AA criteria without claiming full conformance from static or automated checks alone.
- `config/accessibilityConfig.ts` — Centralized focus strategy (**Option A: accessible `Skip intro` button + temporary background `inert` isolation**), restore fallback (`#main-content`), silent live-region policy, and contrast thresholds.
- `utils/accessibilityUtils.ts` — Pure WCAG 2.2 relative luminance & contrast helpers + safe `applyTemporaryInert()` manager.
- `hooks/useFocusRestoration.ts` — Captures valid prior focus and restores it safely with `preventScroll: true` (never blindly focuses `document.body`).
- `controller/entranceSlotContext.ts` — Extracted `EntranceSlotContext` and `useEntranceSlot()` (eliminating the AN-16 `react-refresh/only-export-components` warning).

## 2. Reduced-Motion Policy

- Uses the single existing repository hook `src/hooks/useReducedMotion.ts` (`prefers-reduced-motion: reduce`).
- Evaluated **before** loading or mounting Three.js or SVG chunks (`useEntranceEligibility` → `BYPASS`).
- Does **not** automatically play SVG fallback when reduced motion is enabled.
- Mid-playback preference flip immediately cancels animation, cleans up timers/inert/scroll locks, restores focus, and records `'reduced-motion'` without restarting if later disabled.

## 3. Accessible Skip Control (`ui/SkipEntranceButton.tsx`)

- Native `<button type="button">` with visible label **`Skip intro`** (matches accessible name directly for speech input).
- Touch target: **`min-h-[44px] min-w-[44px]`** (`max-w-[calc(100vw-2rem)]` for zoom safety).
- Placed in bottom-right safe area (`env(safe-area-inset-right/bottom)`).
- Rendered **outside** decorative `aria-hidden="true"` canvas/SVG parents so assistive tech always discovers it immediately.
- **Measured Contrast Fix (AN-17):** Upgraded button border from `border-ivory/35` (`3.01:1` blended on Deep Navy — barely touching the 3:1 threshold!) → **`border-ivory/60`** (`6.30:1`!).

## 4. Contrast Measurements (Calculated via `utils/accessibilityUtils.ts`)

| Element | Foreground | Background | Ratio | WCAG Target |
|---|---|---|---|---|
| Wordmark `RRGI EXHIBITION 2026` | `#F7F4EC` | `#101B35` | `15.53:1` | ≥ `3.0:1` large / `4.5:1` normal |
| Optional tagline | `rgba(247,244,236,0.78)` | `#101B35` | `9.79:1` | ≥ `4.5:1` |
| `Skip intro` label | `#F7F4EC` | `#101B35` | `15.53:1` | ≥ `4.5:1` |
| `Skip intro` border (before fix) | `rgba(247,244,236,0.35)` | `#101B35` | `3.01:1` | ≥ `3.0:1` UI boundary |
| `Skip intro` border (after fix) | `rgba(247,244,236,0.60)` | `#101B35` | `6.30:1` | ≥ `3.0:1` UI boundary |
| `Skip intro` hover / focus ring | `#FF8500` | `#101B35` | `7.00:1` | ≥ `3.0:1` non-text state |
| Signature Orange hairline | `#FF8500` | `#101B35` | `7.00:1` | ≥ `3.0:1` graphical |

*Exact runtime-computed values printed in our AN-17 Node verification log.*

## 5. Keyboard Navigation, Focus Strategy & Restoration

- **Strategy Decision (Option A):** Immediately accessible `Skip intro` button paired with temporary `inert` on `#main-content`, `header`, and `footer` while actively blocking (`devPreviewMode` excluded so `/style-guide` remains interactive).
- `applyTemporaryInert()` records only elements it modified and removes `inert` strictly on those nodes upon completion, skip, failure, reduced motion, or unmount.
- No focus is stolen onto the decorative canvas or non-interactive branding.
- `Escape` dismisses only while active and yields whenever `isExternalDialogOpen` is `true` (never overrides menus, lightboxes, or dialogs).
- `useFocusRestoration` restores prior connected non-inert focus with `{ preventScroll: true }`, falling back to `#main-content` (never `document.body`).

## 6. Decorative Canvas, SVG, Branding & Live-Region Semantics

- **Three.js Canvas:** `aria-hidden="true"`, `role="presentation"`, `pointer-events-none` (unless dev orbit enabled).
- **SVG Fallback:** `aria-hidden="true"`, `role="presentation"`, zero noisy per-path titles or announcements.
- **Branding Overlay:** `<span>`/`<p>` (zero competing `<h1>` heading), defaults to `aria-hidden="true"` so homepage `<h1>` remains singular.
- **Live Regions:** Silent policy (`liveRegionPolicy: 'silent'`) — zero announcements for blueprint, stalls, robotics, lighting, or progress percentages.

## 7. Flashing, Motion Safety, Zoom & Touch

- Zero strobing, rapid flashes, camera shake, spinning, or camera roll across AN-11/AN-12/AN-13/AN-15.
- Browser zoom is never disabled; `max-w-[calc(100vw-2rem)]` prevents button clipping at high zoom.
- Touch requires only one tap on `Skip intro` — no dragging, hover, long-press, or multi-touch gestures.

## 8. Test Matrices

### Keyboard & Focus (Static Code Review)
- `Tab` / `Shift+Tab` / `Enter` / `Space` / `Escape` / `inert` restoration / `preventScroll` restoration: **PASS (static)**.
- Live browser interactive tab/focus tests: **NOT TESTED** (built-in webview browser disconnected).

### Reduced Motion (Static Code Review)
- Initial bypass, refresh bypass, mid-playback cancel, SVG non-trigger, no restart on disable: **PASS (static)**.
- Live OS media-query toggle tests: **NOT TESTED**.

### Assistive Technology
- **NVDA / VoiceOver / TalkBack / axe-core live scan:** **NOT TESTED** in this environment (zero new test frameworks installed).

## 9. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/config/accessibilityConfig.ts`
  - `src/components/motion/exhibition-entrance/utils/accessibilityUtils.ts`
  - `src/components/motion/exhibition-entrance/hooks/useFocusRestoration.ts`
  - `src/components/motion/exhibition-entrance/controller/entranceSlotContext.ts`
  - `docs/exhibition-entrance/AN-17-ACCESSIBILITY.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/ui/SkipEntranceButton.tsx`
  - `src/components/motion/exhibition-entrance/controller/EntranceController.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 10. Known Limitations & AN-18 Readiness

- Automated browser axe-core runs and manual NVDA/VoiceOver/TalkBack sessions remain pending interactive browser/device testing.
- No `npm run build` executed (reserved for AN-20).
- **AN-18 Readiness:** **READY FOR AN-18** (Performance Audit, Bundle Splitting & Cleanup Verification).
