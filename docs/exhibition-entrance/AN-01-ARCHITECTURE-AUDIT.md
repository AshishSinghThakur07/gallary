# AN-01 — Architecture, Motion & Integration Audit

**Project:** RRGI EXHIBITION 2026  
**Target Feature:** Cinematic Isometric Exhibition Assembly (future entrance experience)  
**Document Path:** `docs/exhibition-entrance/AN-01-ARCHITECTURE-AUDIT.md`  
**Audit Date:** 2026-12-27  
**Status:** Completed (read-only audit — no 3D scene, no dependency installs, no production build)

---

## 1. Executive Summary

The repository is a clean **React 19 + TypeScript 6 + Vite 8 (Rolldown) + Tailwind CSS v4** single-page application using **GSAP 3.15.1 + `@gsap/react` 2.1.2 + `ScrollTrigger`** as its sole JavaScript motion engine. No competing motion libraries (e.g., Framer Motion, Anime.js, Lenis) are present.

The existing `BrandedEntrance.tsx` overlay is cleanly isolated behind `RouteTransitionProvider` (`src/layouts/RootLayout.tsx`) and already exposes a reusable context contract (`isEntranceActive`, `hasEntranceSettled`, `replayEntrance`, `markEntranceComplete`) that synchronizes cleanly with `HeroSection.tsx` and `StyleGuidePage.tsx`.

Public-facing branding across the UI and `index.html` is already **RRGI EXHIBITION 2026**; only internal symbol/file names (`InnovathonBrandLockup.tsx`, `InnovathonEmblem`) and a missing Open Graph / structured data layer remain. The single biggest technical risk for the upcoming 3D assembly is **peer dependency compatibility under React 19.3.1, TypeScript 6.0.3, and Vite 8.4.6** (`@react-three/fiber` v9+ vs. imperative `three`), followed by **initial bundle growth** and **missing skip/scroll-lock/fallback controls** in the current entrance.

---

## 2. Actual Repository Architecture

No `docs/` directory existed prior to AN-01; this audit establishes `docs/exhibition-entrance/`.

```text
GALLARY/
├── index.html                               # Root HTML (title, meta description, hero image preload, favicon.svg)
├── package.json                             # npm ("exhibition-ui-foundation"), React 19.3.1, Vite 8.4.6, TS 6.0.3
├── package-lock.json                        # npm lockfile (116,135 bytes)
├── vite.config.ts                           # @vitejs/plugin-react + @tailwindcss/vite + `@` -> `./src` alias (no manual chunking)
├── tsconfig.json                            # Project references -> tsconfig.app.json, tsconfig.node.json
├── tsconfig.app.json                        # strict: true, verbatimModuleSyntax: true, noUnusedLocals/Parameters
├── eslint.config.js
├── scripts/verify-tokens.mjs                # WCAG 2.1 contrast audit against src/styles/tokens.css
├── public/
│   ├── favicon.svg                          # Geometric RRGI emblem favicon
│   └── images/                              # 6 local JPGs (hero, manifesto, categories)
└── src/
    ├── main.tsx                             # StrictMode -> BrowserRouter -> App; self-hosted Fontsource variable fonts
    ├── App.tsx                              # Suspense(LoadingScreen) -> Routes (Home eager; all other routes lazy)
    ├── layouts/RootLayout.tsx               # RouteTransitionProvider -> SkipLink -> GlobalHeader -> main -> Footer
    ├── pages/
    │   ├── FoundationHomePage.tsx           # Hero -> Marquee -> Manifesto -> ShowcaseScale -> Categories -> Projects -> Highlights -> Programme -> Gallery -> Closing
    │   ├── AboutPage.tsx
    │   ├── ExhibitionPage.tsx
    │   ├── ProjectsPage.tsx
    │   ├── ProjectDetailPage.tsx
    │   ├── ProgrammePage.tsx
    │   ├── GalleryPage.tsx
    │   ├── VisitPage.tsx
    │   ├── StyleGuidePage.tsx               # Internal /style-guide route (unlinked from public nav; consumes replayEntrance)
    │   └── NotFoundPage.tsx
    ├── components/
    │   ├── brand/                           # GeometricMarks.tsx, InnovathonBrandLockup.tsx, index.ts
    │   ├── motion/                          # BrandedEntrance, RouteTransitionProvider, PageTransition, LoadingScreen, CurtainReveal, GeometricMotion, StaggerGroup, TextReveal
    │   ├── navigation/                      # GlobalHeader, FullscreenMenu, MenuTrigger, ScrollProgressBar, VisitButton, PageTransition (re-export)
    │   ├── hero/                            # HeroSection, KineticMarquee
    │   ├── manifesto/                       # ManifestoSection
    │   ├── statistics/                      # ExhibitionStatistics, ShowcaseScaleGrid + 10 reusable SVG/CSS/GSAP instruments
    │   ├── categories/                      # ExhibitionCategories, EditorialCategoryPanel, CategoryGraphic, CategoryProgress
    │   ├── projects/                        # FeaturedProjects, EditorialProjectCard, ProjectNavigation
    │   ├── highlights/                      # EventHighlights (06 / Why Attend)
    │   ├── leadership/                      # LeadershipMessage (unmounted on homepage; retained on disk)
    │   ├── programme/                       # ProgrammeTimeline
    │   ├── gallery/                         # GalleryPreviewSection, GalleryLightbox
    │   ├── closing/                         # ClosingInvitation
    │   ├── buttons/, content/, layout/, utility/
    ├── config/                              # hero, manifesto, statistics, categories, projects, programme, gallery, visit, navigation, leadership
    ├── hooks/                               # useEntranceAnimation, useReducedMotion, useRouteTransition
    ├── lib/                                 # cn.ts, motion.ts
    ├── styles/                              # index.css, tokens.css, base.css, motion.css
    └── tokens/designTokens.ts
```

**Runtime Environment:** Node `v24.22.3` · npm `11.19.1` · Lockfile: `package-lock.json`.

**Homepage Section Order (`FoundationHomePage.tsx`):**
1. `HeroSection` (sleek `RRGI EXHIBITION 2026` inline wordmark + `Ideas Beyond Boundaries.` + portrait photo)
2. `KineticMarquee` (infinite CSS scroll strip, pausable)
3. `ManifestoSection` (Deep Navy statement + Warm Ivory experience story)
4. `ExhibitionStatistics` (`03 / SHOWCASE SCALE` — `ShowcaseScaleGrid` scientific instruments)
5. `ExhibitionCategories` (`04 / Six Showcase Zones` — desktop sticky-stack panels)
6. `FeaturedProjects` (`05 / Featured Exhibits` — native horizontal scroll-snap gallery)
7. `EventHighlights` (`06 / Why Attend` — Pure White 2×2 grid)
8. `ProgrammeTimeline` (`07 / Event Schedule` — accordion timetable)
9. `GalleryPreviewSection` (`08 / Inside the Showcase` — dark navy collage + lightbox)
10. `ClosingInvitation` (Signature Orange closing band)

---

## 3. Existing Branded Entrance Analysis

**File:** `src/components/motion/BrandedEntrance.tsx` (262 lines)  
**Coordinator:** `src/components/motion/RouteTransitionProvider.tsx`  
**State Hook:** `src/hooks/useEntranceAnimation.ts` + `src/hooks/useRouteTransition.ts`

| Aspect | Current Behaviour |
|---|---|
| Mount location | Globally inside `RouteTransitionProvider` wrapping `RootLayout` (`src/layouts/RootLayout.tsx`) |
| Route scope | Plays on initial load of **any** route (including direct internal routes like `/projects` or `/visit`), not just `/` |
| Trigger | `shouldShowEntrance` initializes to `!hasSeenEntrance()` (unless `prefers-reduced-motion: reduce`) |
| Animation engine | GSAP timeline (`gsap.context`), 4-stage desktop (`~1.12s`) / concise mobile (`~0.84s`) |
| Completion / exit | Vertical `clipPath` upward curtain reveal + 2px orange edge; calls `onComplete()` -> `markEntranceSeen()` -> `setShouldShowEntrance(false)` |
| Safety ceiling | `window.setTimeout(finish, isMobile ? 1350 : 1650)` guarantees overlay cannot get stuck |
| Storage | `window.sessionStorage` key `exhibition_entrance_seen_v1` (wrapped in `try/catch` in `src/lib/motion.ts`) |
| Refresh behaviour | Does **not** replay on refresh within the same browser tab session (sessionStorage persists across reloads) |
| Navigation behaviour | Does **not** replay during client-side route navigation |
| Scroll locking | **None** — overlay uses `pointer-events-none` and does not modify `document.body.style.overflow` |
| Pointer interaction | `pointer-events-none` — clicks pass through directly to underlying content |
| Artificial loading delay | `useEntranceAnimation` checks `document.fonts.ready` capped at `450ms`, **but `isAssetsReady` is currently unused** by `RouteTransitionProvider` and `BrandedEntrance` |
| Cleanup | Clears `fallbackTimer`, kills `timelineRef.current`, reverts `gsap.context()` |
| React Strict Mode | Safe under double-invocation (`gsap.context` revert + `completed` guard + `markEntranceSeen` only runs on finish) |
| Reduced motion | Immediate bypass: `useEntranceAnimation` sets `activeShow = false` and `BrandedEntrance` returns `null` (also responds mid-visit via `MediaQueryList` listener) |
| Skip mechanism | **Not present** (no keyboard-accessible or clickable skip button) |
| Layout shifts | None (`position: fixed; inset: 0; z-[var(--z-entrance)]`) |
| Back / forward nav | Safe (does not mutate history; ignores `popstate`) |
| Hero synchronization | `HeroSection.tsx` waits for `hasEntranceSettled === true` from `useRouteTransition()` before starting its 5-stage entrance |
| External consumer | `StyleGuidePage.tsx` (lines 83, 1106) invokes `replayEntrance()` |
| Stale comment | Line 245 contains `{/* Provisional Edition Marker */}` |

**Safest Integration Point:** Keep `RouteTransitionProvider` and `RouteTransitionContext` intact and replace only the internals/delegate rendered by `BrandedEntrance.tsx` (preserving `BrandedEntranceProps: { active: boolean; onComplete: () => void }`). This preserves `HeroSection.tsx`, `StyleGuidePage.tsx`, and `RootLayout.tsx` without breaking any contracts.

---

## 4. Global Motion System Inventory

| Component / File | Engine | Type / Pattern | Notes & Risks |
|---|---|---|---|
| `BrandedEntrance.tsx` | GSAP timeline | Fixed overlay (`z-90`), `clipPath` | Replaced in future AN steps; currently lacks skip control |
| `PageTransition.tsx` | GSAP timeline | Fixed overlay (`z-55`), `scaleY` | Skips initial mount (`prevPathRef.current === null`); safe with entrance |
| `HeroSection.tsx` | GSAP + `ScrollTrigger` | 5-stage entrance + desktop parallax (`y: -26..26`) | **Depends on `hasEntranceSettled`** — critical handoff seam |
| `KineticMarquee.tsx` | CSS `@keyframes marqueeScroll` | Infinite `translate3d` (34s) | Pauses on hover & toggle; static under reduced motion |
| `ManifestoSection.tsx` | GSAP + `ScrollTrigger` | Reveal + ring draw + desktop parallax | Triggers on scroll (`once: true`) |
| `ExhibitionStatistics.tsx` & `ShowcaseScaleGrid.tsx` | `@gsap/react` `useGSAP` + `ScrollTrigger` | 5-stage instrument assembly (`once: true`) | Static final state; zero continuous loops |
| `ExhibitionCategories.tsx` | GSAP + `ScrollTrigger` | Desktop sticky stack + `scrub` scale (`0.975`) | Heavy scroll-linked layering on desktop; `z-30` progress bar |
| `FeaturedProjects.tsx` | GSAP + native CSS scroll-snap | Reveal + smooth horizontal scroll | Keyboard ArrowLeft/Right support |
| `EventHighlights.tsx` | GSAP + `ScrollTrigger` | Masked heading + staggered pillars (`once: true`) | Clean, lightweight |
| `ProgrammeTimeline.tsx` | React state + CSS transitions | Accessible accordions | No GSAP conflict |
| `GalleryLightbox.tsx` | React state | Fixed modal (`z-80`) + `body.style.overflow = 'hidden'` | Scroll lock #1 |
| `FullscreenMenu.tsx` | GSAP timeline | Fixed overlay (`z-70`) + `clipPath` + `body.style.overflow = 'hidden'` | Scroll lock #2; focus trap |
| `AccessibleDialog.tsx` | Native `<dialog>` / CSS | Modal dialog (`z-80`) | Scroll lock #3 |
| `ScrollProgressBar.tsx` | `rAF` + `ResizeObserver` | Passive scroll listener, `scaleX` (`z-40`) | Resets cleanly on route change |
| `LoadingScreen.tsx` | CSS `@keyframes` | `editorialSpin` + `hairlineProgress` (`z-90`) | Only shown during lazy route `Suspense` fallback |
| `CurtainReveal`, `GeometricMotion`, `StaggerGroup`, `TextReveal` | GSAP / CSS | Reusable motion primitives | Used on Style Guide / sub-components |

**Conflict Assessment:**
- **No competing JS animation engine.** GSAP is unified across the app.
- **No smooth-scroll hijacker** (only CSS `scroll-behavior: smooth` on `html`, disabled under `prefers-reduced-motion`).
- **Potential conflicts to guard against:**
  1. **Body scroll locks:** 3 existing components (`FullscreenMenu`, `GalleryLightbox`, `AccessibleDialog`) mutate `document.body.style.overflow`. If the future entrance locks scroll, it must save/restore prior overflow cleanly (and unlock immediately on skip/error/unmount).
  2. **Z-index layering:** `--z-entrance: 90` sits cleanly above header (`40`), transition (`55`), overlay (`60`), menu (`70`), and dialog (`80`), and below skip link (`100`). Keep the entrance at `--z-entrance` (or ensure the skip button sits at `--z-skip-link`).
  3. **Hero reveal handoff:** `HeroSection` starts playing immediately once `hasEntranceSettled` turns `true`. Transition timing should hand off smoothly into the final camera move / reveal without a dead frame.
  4. **Continuous loops:** `KineticMarquee` runs a CSS infinite animation *behind* the entrance overlay during playback — negligible on desktop, but pausing/gating isn't needed if it stays compositor-only; **the 3D WebGL canvas itself must unmount completely** once the entrance completes so zero GPU loop persists.
  5. **Direct route vs. homepage:** Decide in AN-02 whether the 3D assembly runs on `/` only or on all initial routes (currently `BrandedEntrance` runs on all routes).

---

## 5. Existing Design Tokens (`src/styles/tokens.css`)

**Palette (raw tokens + AA-verified derivatives):**
- Deep Navy: `--palette-navy: #101b35` (`15.53:1` on ivory)
- Warm Ivory: `--palette-ivory: #f7f4ec`
- Signature Orange: `--palette-orange: #ff8500` (`7.00:1` with Navy ink — never white ink!)
- Editorial Red: `--palette-red: #c93632` (`4.71:1` on ivory)
- Pure White: `--palette-white: #ffffff`
- Muted Slate: `--palette-slate: #68717d` (`4.94:1` on white)
- Slate Ink: `--palette-slate-ink: #59626e` (`5.62:1` on ivory)
- Subtle surfaces/rules: `--palette-ivory-subtle: #efeae0`, `--palette-ivory-rule: #d9d3c4`, `--palette-navy-elevated: #1a2847`, `--palette-navy-muted: #243354`, `--palette-navy-rule: #2b3b5e`
- Interactive tones: `--palette-orange-hover: #e67700`, `--palette-orange-active: #cc6a00`, `--palette-red-hover: #a82b28`

**Typography (self-hosted `@fontsource-variable/*`):**
- Display: `--font-display: 'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, sans-serif` (weights 400–700, hero tracking `-0.04em`)
- Editorial: `--font-editorial: 'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif` (italic emphasis)
- Sans / UI / Labels: `--font-sans: 'Manrope Variable', 'Manrope', system-ui, -apple-system, sans-serif` (label tracking `0.12em`–`0.18em`, uppercase)

**Geometry, Elevation, Easing & Breakpoints:**
- Radii: sharp `0px` (`--radius-none`), `2px`, `4px`, `6px`; `9999px` strictly for circular dots.
- Borders: `1px` hairline, `1.5px` brand, `2px` strong.
- Elevation: flat (`none`), subtle (`0 1px 2px rgba(16, 27, 53, 0.06)`), dialog (`0 20px 56px rgba(16, 27, 53, 0.2)`).
- Easing (`src/lib/motion.ts` & `tokens.css`): standard `[0.4, 0, 0.2, 1]`, editorial `[0.22, 1, 0.36, 1]`, sharp `[0.16, 1, 0.3, 1]`, exit `[0.55, 0, 1, 0.45]`; GSAP `content: 'power2.out'`, `entrance: 'power3.out'`, `panel: 'power2.inOut'`.
- Breakpoints: Mobile `< 768px` (4 cols), Tablet `768px–1023px` (8 cols), Desktop `>= 1024px` (12 cols, max `1600px`).
- Z-index scale: `base: 0`, `sticky: 20`, `header: 40`, `transition: 55`, `overlay: 60`, `menu: 70`, `dialog: 80`, `entrance: 90`, `skip-link: 100`.
- Brand assets: `public/favicon.svg` (Navy/Ivory/Orange/Red emblem), `InnovathonEmblem` SVG component, `OrangeAsterisk` SVG mark.

---

## 6. Branding Consistency Findings

**Official Event Name:** `RRGI EXHIBITION 2026`

**Public-Facing Status:** Clean — zero rendered occurrences of `RRGI Innovathon 2.0`, `Innovathon 2.0`, or `RRGI Innovathon` remain in `index.html`, `src/config/*`, `src/pages/*`, header, hero, marquee, footer, or `BrandedEntrance`.

**Internal Identifiers & Non-Public Gaps Found:**

| Location | Finding | Category | Recommended Action |
|---|---|---|---|
| `src/components/brand/InnovathonBrandLockup.tsx` | Filename + `InnovathonEmblem`, `InnovathonBrandLockup` symbol names (re-exported by `brand/index.ts`, used in `GlobalHeader.tsx` & `FullscreenMenu.tsx`) | Internal symbol name | Leave untouched in AN-01; optional rename to `ExhibitionBrandLockup` / `ExhibitionEmblem` in a future refactor |
| `package.json` line 2 | `"name": "exhibition-ui-foundation"` | Internal package identifier | Leave untouched (no user-facing impact) |
| `src/lib/motion.ts` line 56 | `ENTRANCE_SESSION_KEY = 'exhibition_entrance_seen_v1'` | Internal sessionStorage key | Consider bumping version (`_v2`) only when the new 3D entrance ships |
| `src/components/motion/BrandedEntrance.tsx` line 245 | Stale comment `{/* Provisional Edition Marker */}` | Internal code comment | Clean up when updating `BrandedEntrance` |
| `src/components/leadership/LeadershipMessage.tsx` & `src/config/leadership.ts` | Unmounted legacy files on disk containing `"Text-led provisional layout..."` | Unused legacy module | Ignore for entrance work; confirm before removing later |
| `index.html` | Missing Open Graph (`og:title`, `og:description`, `og:image`), Twitter tags, and JSON-LD structured data | SEO / social metadata | Add verified metadata once event date & share image are finalized |

---

## 7. Dependency Compatibility Report

**Already Installed (`package.json`, npm / `package-lock.json`):**

| Package | Version | Role |
|---|---|---|
| `react` / `react-dom` | `^19.3.1` | UI runtime |
| `typescript` | `^6.0.3` | Strict compiler (`verbatimModuleSyntax: true`) |
| `vite` | `^8.4.6` | Dev server & Rolldown bundler |
| `gsap` | `^3.15.1` | Master timeline sequencing |
| `@gsap/react` | `^2.1.2` | Scoped lifecycle hook (`useGSAP`) |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Layout & token utility styling |
| `react-router-dom` | `^7.18.8` | Routing |
| `lucide-react` | `^1.96.0` | Minimal UI icons |

**Not Yet Installed (Required for Future 3D Assembly):**
- `three` + `@types/three`
- Optional: `@react-three/fiber` **v9+** (v8 is incompatible with React 19!) and `@react-three/drei` (React 19 compatible release)

**Compatibility Risks & Recommended Plan for AN-02 / AN-03:**
1. **React 19.3.1 & TypeScript 6.0.3 peer ranges:** Before installing `@react-three/fiber` or `@react-three/drei`, inspect exact `peerDependencies` via `npm view`. Do **not** use `--legacy-peer-deps` or `--force`.
2. **Vite 8.4.6 (Rolldown):** Verify clean ESM tree-shaking of `three` and configure dynamic `import()` + manual chunking in `vite.config.ts` so `three` never enters the main homepage bundle.
3. **Architecture Decision Point:** Compare:
   - **Option A (Declarative R3F v9):** `@react-three/fiber` + `three` (+ `@types/three`, selective `@react-three/drei` utilities only if genuinely needed).
   - **Option B (Lean Imperative Three.js):** `three` + `@types/three` directly inside a React ref-managed `ExhibitionCanvas` driven by GSAP (zero R3F peer-dependency risk, smallest bundle, instant disposal control, ideal for a single deterministic 3–4s entrance!).

*No dependencies were installed during AN-01.*

---

## 8. Proposed Modular Animation Architecture

Adapted to the repository's existing conventions (`src/components/motion/` + `@/` alias):

```text
src/components/motion/
  BrandedEntrance.tsx                     # Preserved public contract ({ active, onComplete }); lazy-loads ExhibitionEntrance
  exhibition-entrance/
    ExhibitionEntrance.tsx                # State machine host, capability routing, error boundary, skip/scroll handling
    ExhibitionCanvas.tsx                  # Lazy-loaded WebGL canvas host + disposal + context-loss handler
    ExhibitionScene.tsx                   # Isometric camera rig, palette lighting & assembly root
    scene/
      BlueprintGrid.tsx                   # Stage 1: Engineering blueprint lines (Warm Ivory / Navy strokes)
      ExhibitionPlatform.tsx              # Stage 2: Isometric architectural platform emergence
      ExhibitionStalls.tsx                # Stage 3: Minimalist stalls & modular plinth assembly
      ScientificExhibits.tsx              # Stage 4: Procedural geometric exhibits (solar rig, rover, pavilion, rings)
      RoboticAssembly.tsx                 # Stage 5: Articulated robotic arm placing selected exhibit
      ExhibitionLighting.tsx              # Stage 6: Key/fill/rim + subtle warm orange practical accents
    animation/
      entranceTimeline.ts                 # Master GSAP timeline orchestrating stages 1–9
      cameraTimeline.ts                   # Isometric push-in & seamless handoff curve
      assemblyTimeline.ts                 # Synchronized procedural geometry + arm choreography
    fallback/
      ExhibitionEntranceSVG.tsx           # Tier C: Lightweight animated isometric SVG assembly
      StaticEntrance.tsx                  # Tier D: Accessible instant branding / direct bypass
    ui/
      EntranceBranding.tsx                # Stage 7: RRGI EXHIBITION 2026 typographic overlay
      SkipEntranceButton.tsx              # Keyboard-accessible skip control (high-contrast, visible focus)
    hooks/
      useEntranceLifecycle.ts             # Finite state machine + visibilitychange + Strict Mode safety
      useDeviceCapability.ts              # WebGL probing + non-invasive Tier A/B/C/D selection
    config/
      entranceConfig.ts                   # Feature flags, durations, session key, route gating
      sceneConfig.ts                      # Dimensions, stall coordinates, camera presets
      motionTokens.ts                     # Re-exports/maps src/lib/motion.ts + tokens.css hex constants
    types/
      entrance.types.ts                   # EntranceState, RenderingTier, scene props
```

*Reuse note:* Existing `src/hooks/useReducedMotion.ts` will be imported directly rather than duplicated inside `exhibition-entrance/hooks/`. No placeholder files are created in AN-01.

---

## 9. Entrance Lifecycle Plan

**Finite States:**
`IDLE` -> `INITIALISING` -> `ASSEMBLING` -> `BRANDING` -> `TRANSITIONING` -> `COMPLETED`  
Terminal branches: `SKIPPED` (user action / ESC), `FALLBACK` (WebGL fail, context loss, slow chunk, or reduced motion).

| Scenario | Planned Handling |
|---|---|
| First visit (session) | Play once (Tier A/B/C/D), then `markEntranceSeen()` on `COMPLETED`/`SKIPPED`/`FALLBACK` |
| Subsequent navigation | Skip entrance entirely (`IDLE`); `PageTransition` handles inter-route wipes |
| Browser refresh (same tab) | Session key persists -> skip entrance immediately (user sees homepage without waiting) |
| Back / forward nav | Never replays; does not touch browser history |
| Direct internal route visit | Default proposal: play concise Tier C/A entrance **or** skip on non-`/` routes (decision logged in Section 18) |
| WebGL failure / context loss | Immediately catch via ErrorBoundary + `webglcontextlost` listener -> switch to `ExhibitionEntranceSVG` or `COMPLETED` |
| Reduced motion | Bypass directly to `COMPLETED` (homepage visible immediately, zero wait) |
| Slow network / chunk stall | Bounded lazy-import timeout (`~1000ms`): fall back to Tier C SVG or immediate reveal — never show fake progress % |
| User skip (click / `Esc`) | Instantly kill active timeline, dispose WebGL resources, restore scroll/focus, transition to `SKIPPED` |
| Unmount / Strict Mode | AbortController + GSAP context revert + explicit `renderer.dispose()` / geometry / material cleanup |
| Tab visibility change | Pause timeline when `document.hidden`; resume safely or complete on return if ceiling exceeded |

---

## 10. Responsive Capability-Based Rendering Strategy

Capabilities are evaluated via WebGL availability, `WEBGL_debug_renderer_info` / context attributes (non-invasive, no fingerprinting), `navigator.hardwareConcurrency` (when available), `navigator.deviceMemory` (when available), `prefers-reduced-motion`, and viewport metrics — **never viewport width alone**:

- **Tier A — Full 3D:** Procedural isometric platform, stalls, scientific exhibits, robotic arm, soft controlled shadows, smooth camera push-in (`dpr` capped at `2`).
- **Tier B — Optimised 3D:** Simplified geometry/segments, basic/no dynamic shadows, `dpr` capped at `1.25–1.5`, slightly shorter assembly timeline (`~3.0s`).
- **Tier C — Animated SVG:** Crisp isometric blueprint-to-platform-to-exhibit SVG assembly driven by GSAP/CSS stroke-draw & transforms (zero WebGL, tiny footprint).
- **Tier D — Accessible Static / Bypass:** Immediate homepage access under `prefers-reduced-motion` or critical failure; optional instant static branding for `StyleGuidePage` replay.

---

## 11. Performance Risks & Proposed Budgets

*Baseline note:* **No production build or Lighthouse benchmark was run during AN-01** per scope rules. The most recent build observed earlier in the session (before AN-01) produced:
- Main JS chunk: `~541.40 kB` raw / `~168.39 kB` gzip (already above Vite's `500 kB` chunk warning!)
- CSS chunk: `~96.91 kB` raw / `~20.21 kB` gzip
- Fonts: self-hosted variable WOFF2 via `@fontsource-variable/*` (zero external CDN requests)

**Proposed Future Budgets (Targets — Not Yet Measured):**

| Metric | Target |
|---|---|
| Entrance duration (Tier A desktop) | `<= 3.8–4.0s` (hard safety ceiling `5.0s`) |
| Entrance duration (Tier B / mobile) | `<= 2.6–3.0s` |
| Lazy-loaded 3D chunk size | Isolated async chunk (`0 kB` added to initial homepage critical path when skipped/return visit) |
| Frame rate (Tier A capable desktop) | `60 FPS` target |
| Draw calls / triangles | `< 45` draw calls, `< 35k` triangles (procedural box/cylinder/extrude geometry only) |
| External `.glb`/`.gltf` models & textures | `0` large downloads (100% procedural + brand colours) |
| Device pixel ratio cap | `<= 2.0` (Tier A), `<= 1.5` (Tier B) |
| Post-completion GPU loop | `0` (`Canvas` completely unmounted & disposed after `COMPLETED`/`SKIPPED`) |
| Layout shift (CLS) | `0.00` (fixed fullscreen overlay, zero document flow modification) |

---

## 12. Accessibility Requirements

- **Skip control:** Visible, keyboard-focusable `Skip Entrance` button (`Enter`/`Space`, plus `Escape` key), styled with high-contrast Navy/Ivory/Orange focus ring tokens (`--z-skip-link`).
- **Canvas accessibility:** `aria-hidden="true"` and `role="presentation"` on decorative WebGL/SVG canvas so screen readers ignore geometry.
- **Branding text:** Accessible text (`RRGI EXHIBITION 2026`) exposed politely without trapping focus inside the entrance overlay.
- **No flashing / no audio:** Strictly smooth architectural lighting ramps, zero strobing, zero audio autoplay.
- **Reduced motion:** Immediate bypass to homepage using the existing `useReducedMotion` hook.
- **Focus & scroll safety:** Return focus cleanly to `#main-content` or skip link target on exit/skip; guarantee `document.body.style.overflow` restoration in cleanup.

---

## 13. Integration Risk Matrix

| Risk | Severity | Affected Area | Proposed Mitigation |
|---|---|---|---|
| React 19.3 / TS 6.0 / Vite 8 peer incompatibility with R3F | High | Build & compilation | Verify `peerDependencies` before install; consider lean imperative `three` option if R3F v9 lags |
| Existing main JS bundle already `> 500 kB` | High | Initial load / LCP | Strict `React.lazy()` dynamic import for WebGL chunk + `vite.config.ts` chunk splitting; skip downloading on return visits/reduced motion |
| WebGL unsupported or context lost mid-animation | High | Entrance availability | ErrorBoundary + `webglcontextlost` listener -> instant fallback to Tier C SVG or `COMPLETED` |
| Mobile GPU / battery overload | High | Mobile UX & FPS | Tier B/C routing, DPR cap, low-poly procedural geometry, immediate unmount on complete |
| Scroll lock conflict with `FullscreenMenu` / `GalleryLightbox` / `AccessibleDialog` | Medium | Navigation & scrolling | Only lock while actively visible, save/restore previous `overflow` value, unlock immediately on skip/error/unmount |
| `HeroSection` timing mismatch | Medium | Above-the-fold reveal | Preserve `hasEntranceSettled` trigger and overlap final camera push-in with curtain reveal |
| Duplicate playback / Strict Mode double-mount | Medium | Entrance lifecycle | Single `completed` ref guard, `gsap.context` / `useGSAP` cleanup, dispose WebGL context on unmount |
| Stale internal symbol names (`InnovathonBrandLockup`) | Low | Developer clarity | Documented in Section 6; avoid blind global rename during entrance work |
| Missing OG / structured data in `index.html` | Low | Social sharing / SEO | Add once final event date & hero share image are confirmed |
| Unmounted `LeadershipMessage` still on disk | Low | Code cleanliness | Keep untouched during entrance work |

---

## 14. Files Proposed for Modification (Future Prompts)

- `src/components/motion/BrandedEntrance.tsx` — Delegate cleanly to `ExhibitionEntrance` while keeping `{ active, onComplete }` props
- `src/hooks/useEntranceAnimation.ts` — Optionally wire `isAssetsReady` and add `SKIPPED`/`FALLBACK` completion reasons
- `src/lib/motion.ts` — Coordinate entrance timing constants (and bump session key version at launch if desired)
- `src/components/hero/HeroSection.tsx` — Minor handoff polish only if needed so hero reveal follows the 3D push-in seamlessly
- `vite.config.ts` — Add explicit chunk splitting rule for `three` (once installed)
- `package.json` & `package-lock.json` — Minimal 3D dependency installation in AN-02/AN-03

## 15. Files Proposed for Creation (Future Prompts)

Files listed in Section 8 under `src/components/motion/exhibition-entrance/`, created **incrementally** as each AN prompt requires them (no empty placeholder scaffolding).

## 16. Files That Must Remain Untouched

- `src/pages/FoundationHomePage.tsx` (section order & content)
- `src/components/statistics/*` (`03 / SHOWCASE SCALE` scientific instruments)
- `src/components/categories/*`, `src/components/projects/*`, `src/components/highlights/*`, `src/components/programme/*`, `src/components/gallery/*`, `src/components/closing/*`, `src/components/manifesto/*`
- `src/components/navigation/GlobalHeader.tsx`, `FullscreenMenu.tsx`, `ScrollProgressBar.tsx`
- `src/config/*` (content configurations)
- `src/styles/tokens.css`, `src/styles/base.css` (global design tokens)
- All secondary routes (`AboutPage`, `ExhibitionPage`, `ProjectsPage`, `ProjectDetailPage`, `ProgrammePage`, `GalleryPage`, `VisitPage`, `NotFoundPage`, `StyleGuidePage`)

---

## 17. Recommended Implementation Sequence (AN-02 → AN-20)

- **AN-02:** Finalize 3D stack decision (R3F v9 vs. imperative `three`), install verified compatible deps, configure `vite.config.ts` chunk splitting, create `entrance.types.ts` & config modules.
- **AN-03:** Implement `useEntranceLifecycle`, `useDeviceCapability`, `ExhibitionEntrance` shell, `SkipEntranceButton`, ErrorBoundary, and session/route gating.
- **AN-04:** Build Tier C `ExhibitionEntranceSVG` fallback and Tier D `StaticEntrance`.
- **AN-05:** Build `ExhibitionCanvas` + `ExhibitionScene` + isometric camera rig + context-loss & disposal handling.
- **AN-06:** Implement `BlueprintGrid` (engineering drawing stage).
- **AN-07:** Implement `ExhibitionPlatform` emergence.
- **AN-08:** Implement `ExhibitionStalls` modular assembly.
- **AN-09:** Implement `ScientificExhibits` procedural geometry (aligned with the 6 RRGI zones).
- **AN-10:** Implement `RoboticAssembly` articulated arm positioning sequence.
- **AN-11:** Implement `ExhibitionLighting` (architectural key/fill/rim + subtle orange accents).
- **AN-12:** Build `EntranceBranding` (`RRGI EXHIBITION 2026` sleek wordmark overlay).
- **AN-13:** Wire `assemblyTimeline.ts` (Stages 1–6).
- **AN-14:** Wire `cameraTimeline.ts` (push-in & reveal angle).
- **AN-15:** Unify master `entranceTimeline.ts` & seamless handoff to `HeroSection`.
- **AN-16:** Tune Tier B optimised 3D settings & mobile responsiveness.
- **AN-17:** Accessibility pass (focus, keyboard skip, screen-reader verification, reduced motion).
- **AN-18:** Performance profiling (chunk size, draw calls, memory disposal, FPS).
- **AN-19:** Cross-route, back/forward, tab-visibility, Strict Mode & WebGL-failure QA pass.
- **AN-20:** Final production build (`npm run build`), WCAG token verification, and launch sign-off.

---

## 18. Unresolved Decisions & Blockers

1. **R3F v9 vs. imperative `three`:** Confirm before AN-02 installs packages, based on exact `react@19.3.1` + `typescript@6.0.3` peer compatibility.
2. **Direct internal route visits:** Confirm whether the 3D entrance plays only on `/` (recommended for fast deep-link access) or globally on the first visit to any route (current behaviour).
3. **Final event dates & OG share image:** Needed before adding Open Graph / JSON-LD metadata to `index.html`.
4. **Skip button placement:** Confirm preferred corner (e.g., bottom-right crisp bordered button matching the site's `0px` Swiss button language).

---

## 19. Verification Results (AN-01)

- Inspected `package.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/layouts/RootLayout.tsx`, `src/pages/FoundationHomePage.tsx`, `src/components/motion/*`, `src/components/navigation/*`, `src/components/hero/*`, `src/components/gallery/GalleryLightbox.tsx`, `src/components/categories/ExhibitionCategories.tsx`, `src/hooks/*`, `src/lib/motion.ts`, `src/styles/*`, `src/tokens/designTokens.ts`, and `src/config/*`.
- Verified Node `v24.22.3` / npm `11.19.1` and ran targeted searches for outdated branding (`Innovathon`, `2.0`), `ScrollTrigger` / `gsap.context` / `useGSAP` / `requestAnimationFrame` / `body.style.overflow` usage, and `replayEntrance` callers.
- **No dependencies installed.**
- **No application source files modified.**
- **No production build (`npm run build`) executed.**

---

## 20. Readiness Status for AN-02

**Status:** **READY FOR AN-02** (pending confirmation of the 3D stack choice — R3F v9 vs. imperative `three` — and route-scope preference in Section 18).
