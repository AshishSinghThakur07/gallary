# AN-16 — Loading Lifecycle & Session Management

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-16-ENTRANCE-LIFECYCLE.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Entrance Controller Architecture

One authoritative operational controller (`controller/EntranceController.tsx`) coordinates eligibility, session markers, reduced motion, lazy render-slot selection, initialization timeouts, hard fail-open deadlines, tab visibility reconciliation, bfcache restoration, safe scroll locking, and the accessible `Skip intro` button.

Zero external state-machine dependencies. Zero eager Three.js imports inside `controller/`, `config/entrancePolicy.ts`, `utils/sessionStorageUtils.ts`, or `hooks/useEntranceEligibility.ts`.

## 2. Lifecycle State Machine (`controller/entranceStateMachine.ts`)

12 deterministic states:
`IDLE`, `CHECKING_ELIGIBILITY`, `SELECTING_RENDERER`, `INITIALISING`, `READY`, `PLAYING`, `TRANSITIONING`, `COMPLETED`, `SKIPPED`, `BYPASSED`, `FALLBACK`, `FAILED_OPEN`.

- Terminal states (`COMPLETED`, `SKIPPED`, `BYPASSED`, `FAILED_OPEN`) have zero outgoing transitions — preventing duplicate replays or competing completion callbacks within a controller lifetime.
- `getNextFallbackMode()` enforces a strictly finite one-way escalation chain (`FULL_3D | OPTIMIZED_3D → SVG → STATIC → BYPASS`, jumping directly to `BYPASS` when `< 900ms` budget remains).

## 3. Route Eligibility

`ENTRANCE_POLICY.eligibleRoutes = ['/']` (homepage only).  
Direct visits to `/about`, `/exhibition`, `/projects`, `/projects/:projectId`, `/programme`, `/gallery`, `/visit`, `/style-guide`, and unknown routes bypass immediately with zero redirects.

## 4. Session Policy & Storage Schema (`utils/sessionStorageUtils.ts`)

- **Key:** `rrgi-exhibition-2026:entrance:v1` (`sessionStorage`, NOT `localStorage`).
- **Schema:** `{ version: 1, outcome: SessionOutcome, completedAt: number }`.
- **Valid outcomes:** `'completed' | 'skipped' | 'reduced-motion' | 'fallback-completed' | 'bypassed' | 'failed-open'`.
- Zero personal data, user IDs, device fingerprints, or analytics.
- **Degraded storage:** If `sessionStorage` throws (`SecurityError`, disabled storage), `storageFailed` latches `true` (no repeated retries) and uses an in-memory `Map` fallback (explicitly scoped to SPA lifetime — does not survive full page reload). Malformed or unknown-version records are removed silently.
- **Note on duplicated/opener tabs:** Some browsers copy `sessionStorage` when duplicating or opening tabs via `window.open`; this is standard browser behavior.

## 5. Renderer Selection Policy (`selectEntranceRenderer`)

Strict progressive enhancement order:
1. Route eligibility (`/` only) → otherwise `BYPASS`
2. Session completion marker → otherwise `BYPASS`
3. Reduced-motion preference → otherwise `BYPASS`
4. WebGL capability & quality tier (`HIGH → FULL_3D`, `BALANCED → OPTIMIZED_3D`, `LOW | no WebGL → SVG`)

## 6. Time Budgets & Fail-Open Deadlines (`config/entrancePolicy.ts`, `hooks/useEntranceTimeout.ts`)

Provisional configurable values (refined during AN-18):
- **WebGL initialization budget:** `750ms` (on expiry → escalates to `SVG` if remaining budget allows, else `FAILED_OPEN`).
- **Hard total 3D deadline:** `5200ms` (fail-open ceiling covering init + ~4.0s sequence + transition buffer).
- **Hard total SVG deadline:** `3400ms`.
- Never acts as an artificial minimum wait; early completion and `Skip intro` immediately clear all timers.

## 7. Skip Control (`ui/SkipEntranceButton.tsx`)

- Exact visible label: **`Skip intro`**.
- Real accessible `<button type="button">` with `min-h-[44px]`, crisp `focus-visible` ring, subtle `ArrowRight` icon, zero heavy glassmorphism.
- Positioned in the **bottom-right safe area** using `env(safe-area-inset-right)` and `env(safe-area-inset-bottom)`.
- Available **immediately** while the entrance blocks access.
- Optional `Escape` shortcut yields whenever `isExternalDialogOpen` is `true` so fullscreen menus/modals/lightboxes never collide.

## 8. Cancellation, Race Conditions & Cleanup

- Monotonic `generationRef` invalidates late dynamic imports or stale async renderer callbacks after skip, timeout, fallback switch, or unmount.
- Single idempotent `finalize(terminal, outcome)` guarantees completion + session write fire strictly once.
- **Scroll lock safety:** Stores both `prevOverflowRef` and `appliedOverflowRef` (`'hidden'`), restoring prior overflow **only** if no external component changed it meanwhile.
- **Tab visibility:** `usePageVisibility` reconciles remaining deadline immediately when returning to a backgrounded tab.
- **bfcache:** `pageshow` (`event.persisted`) bypasses cleanly instead of replaying motion.

## 9. Development Preview (`/style-guide`)

Added AN-16 session diagnostics & controls in `EnvironmentPreview.tsx`:
- Live session marker readout (`rrgi-exhibition-2026:entrance:v1` + `(MEM)` indicator when degraded).
- Init/total deadline readout (`750ms init / 5200ms max`).
- `Reset Session`, `Refresh Marker`, and `Sim Deadline` controls.

## 10. Lifecycle Test Matrix (Code-Level)

| Case | Status | Evidence |
|---|---|---|
| 01–06 Route eligibility & session bypass | PASS (static) | `isRouteEligibleForEntrance` + `selectEntranceRenderer` |
| 07–09 New session, disabled storage, malformed marker | PASS (static) | `sessionStorageUtils.ts` validation & `memoryStore` |
| 10–11 Reduced motion initial & mid-playback | PASS (static) | `useEntranceEligibility` + `useEffect` bypass |
| 12–15 WebGL unavailable, failure, init timeout, total deadline | PASS (static) | `getNextFallbackMode` + `useEntranceTimeout` |
| 16–20 Skip at any stage | PASS (static) | `SkipEntranceButton` immediate `finalize('SKIPPED', 'skipped')` |
| 21–22 Tab hidden / unmount cleanup | PASS (static) | `usePageVisibility` + `generationRef` + `clearAllTimers` |
| 23–25 Strict Mode, duplicate callbacks, pending async | PASS (static) | `terminatedRef` idempotency guard |
| Live browser / bfcache / multi-tab physical tests | NOT TESTED | Built-in webview browser disconnected |

## 11. Files Created & Modified

- **Created:**
  - `src/components/motion/exhibition-entrance/config/entrancePolicy.ts`
  - `src/components/motion/exhibition-entrance/utils/sessionStorageUtils.ts`
  - `src/components/motion/exhibition-entrance/controller/entranceStateMachine.ts`
  - `src/components/motion/exhibition-entrance/hooks/usePageVisibility.ts`
  - `src/components/motion/exhibition-entrance/hooks/useEntranceEligibility.ts`
  - `src/components/motion/exhibition-entrance/hooks/useEntranceTimeout.ts`
  - `src/components/motion/exhibition-entrance/ui/SkipEntranceButton.tsx`
  - `src/components/motion/exhibition-entrance/controller/EntranceController.tsx`
  - `docs/exhibition-entrance/AN-16-ENTRANCE-LIFECYCLE.md`
- **Modified:**
  - `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx`
  - `src/components/motion/exhibition-entrance/index.ts`

## 12. Known Limitations & AN-17 Readiness

- Public `BrandedEntrance.tsx`, `RouteTransitionProvider.tsx`, homepage sections, and routes remain untouched until AN-19.
- Live browser bfcache & multi-tab verification pending interactive testing at `http://localhost:5173/style-guide`.
- No `npm run build` executed (reserved for AN-20).
- **AN-17 Readiness:** **READY FOR AN-17** (Full Accessibility Audit, Focus Management & Screen-Reader Polish).
