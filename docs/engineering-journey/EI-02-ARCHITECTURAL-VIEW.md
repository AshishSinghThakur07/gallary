# EI-02 — Architectural View Animation Integration

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-02` — Architectural View Animation Integration  
**Date:** `2026-12-28`  
**Production Build Executed:** None (targeted lint, typecheck, token audit, and live dev-server checks only per EI-02 Section 20)

---

## 1. Original Animation Preserved

- **Preserved source:** `src/components/motion/exhibition-entrance/` — **all 122 original files intact** (zero deletions, zero overwrites, zero replacement geometry).
- **Original renderer type:** Hybrid real-time procedural **Three.js / React Three Fiber WebGL 3D + GSAP + standalone isometric SVG fallback** (`SVGExhibitionScene`).
- **Stub preserved for rollback:** `src/components/internal-exhibition/scenes/MiniatureModelScene.tsx` remains untouched on disk (unreferenced).
- **Minimal surgical adaptations inside `exhibition-entrance/`:**
  - `animation/masterEntranceTimeline.ts` — added `experienceMode: 'embedded'` with optional `EmbeddedTimelineSchedule` (clean sequential Blueprint → Platform → Booths → Exhibits → Robotics → Lighting; leaves `'construction'` and `'cinematic10s'` untouched).
  - `animation/blueprintTimeline.ts` — tracked `handoffTween` so `reset()`, `pause()`, `seek()`, `completeImmediately()`, `cancel()`, and `destroy()` cleanly cancel/pause mid-handoff fades (prevents ghost opacity overwrites on Replay).
  - `ExhibitionScene.tsx` — forwarded R3F `useThree((s) => s.invalidate)` into `createMasterEntranceTimeline` (enables true `frameloop="demand"` idle stop), forwarded `embeddedSchedule` and `embeddedFit`.
  - `ExhibitionCanvas.tsx` — passed through optional `embeddedSchedule` and `embeddedFit`.
  - `scene/SceneCamera.tsx` — added optional `embeddedFit?: boolean` computing tight container-based orthographic zoom from `getExhibitionBounds().completed` (no fullscreen wordmark top reserve; recalculates automatically on resize/fullscreen).
  - `hooks/useSceneReadiness.ts` — moved `onReady` / `onFailure` callbacks out of `setSnapshot` updaters into `useEffect` (resolved pre-existing React `setState`-in-render error caught during live verification).
  - `config/entrancePolicy.ts` — added `EntranceExperienceMode` rollout switch defaulting to `'static-placeholder'`.

---

## 2. New Embedded Destination & Frame Preservation

- **Location:** Section `02 / #about` left sticky `<aside>` in `src/components/manifesto/ManifestoSection.tsx`.
- **Frame component:** `src/components/internal-exhibition/PaperSceneFrame.tsx` — preserved verbatim (`SCALE MODEL`, `Conceptual Layout`, `ARCHITECTURAL VIEW`, white paper frame, layered border, `aspect-[16/10]`, caption `"Conceptual architectural miniature illustrating the six-zone atrium layout."`).
- **Media surface:** Retains Deep Navy (`#101B35`) background inside the `16:10` mounting plate (`383.94 × 239.35 px` verified at `1280×800`).

---

## 3. Playback, Replay, Fullscreen & Reduced-Motion Behavior

- **Viewport-gated playback (`ArchitecturalExperience.tsx`):**
  - Preload `IntersectionObserver` (`rootMargin: '180px 0px'`, `threshold: 0.01`) lazy-loads `ArchitecturalMedia.tsx` slightly before entering the viewport.
  - Playback `IntersectionObserver` (`rootMargin: '0px'`, `threshold: 0.2`) plays the sequential **6.60s** assembly once on first meaningful visibility, pauses when scrolled away (preserving progress), resumes on return, and holds the completed model thereafter (no infinite looping).
  - `usePageVisibility` pauses when the tab is backgrounded.
- **Sequential schedule (`src/config/architecturalExperience.ts`):**
  - `0.00–1.05s` Blueprint (`fadeForPlatformHandoff` at `1.00s`, `0.35s`)
  - `0.95–2.00s` Platform
  - `1.95–3.15s` Exhibition Stalls
  - `3.10–4.15s` Scientific Exhibits
  - `4.10–6.45s` Robotic Pick-and-Place
  - `0.00–6.20s` Cinematic Lighting ramp (total `6.60s`)
- **Lower-edge controls (`ArchitecturalControls.tsx`):**
  - Imperatively updated `1.5px` Signature Orange progress hairline (zero React re-renders per frame).
  - Stage readout (`01 · BLUEPRINT` → `COMPLETE · ARCHITECTURAL VIEW`), **Play / Pause** toggle (shown while incomplete), **Replay**, and **Fullscreen** button (hidden automatically if `!document.fullscreenEnabled`).
  - Replay resets blueprint (including tracked `handoffTween`), platform, stalls, exhibits, robotics, attachment, lighting, and progress inside the **same single `<Canvas>`** — zero duplicate contexts or timelines.
- **Fullscreen:** Uses standard Fullscreen API (`requestFullscreen` / `exitFullscreen`, `fullscreenchange` listener, browser Escape handling). R3F updates `size` and `SceneCamera` re-computes orthographic framing automatically.
- **Poster / fallback:** Authentic settled `SVGExhibitionScene` renders underneath until WebGL reports first frame ready (`opacity` crossfade, zero blank black box), and serves permanently if WebGL is unavailable or context is lost.
- **Reduced motion:** Shows the settled isometric `SVGExhibitionScene` poster initially with zero autoplay motion; clicking **Replay** still allows intentional playback.

---

## 4. Global Entrance Separation & Concurrency

- `ENTRANCE_POLICY.experienceMode` is now **`'static-placeholder'`**:
  - `BrandedEntrance.tsx` renders `StaticEntrance` inside `EntranceController` (`forceMode="STATIC"`) with a `900ms` auto-dismiss, immediate `Skip intro` / `Escape` support, **zero Three.js download**, and **zero empty video player / nonexistent media paths**.
  - One-flag rollback preserved: `'exhibition-assembly'` restores `CinematicEntrance3D`, `'legacy'` restores `LegacyBrandedEntrance`, `'disabled'` bypasses immediately, and `'engineering-journey'` is reserved for `EI-29`.
- **Concurrency guard:** `ArchitecturalExperience` reads `useRouteTransition().isEntranceActive` and refuses to mount or autoplay the 3D scene while the global preloader is active.

---

## 5. Performance Observations

- `frameloop="demand"` wired to R3F `invalidate()` drops the canvas to **0 active render frames** when paused or once completed.
- Progress bar uses `requestAnimationFrame` strictly while `shouldPlay && !hasCompleted`, cancelling on pause/complete/unmount.
- `BALANCED` quality profile (`shadowMapSize: 1024`, clamped DPR) suits the verified integrated `Intel(R) UHD Graphics` machine.
- Heavy 3D code stays lazy-loaded inside `ArchitecturalMedia.tsx` (`React.lazy`) and is never mounted while the preloader is active or before `#about` approaches view.

---

## 6. Files Created & Modified

### Created
- `src/config/architecturalExperience.ts`
- `src/components/architectural-view/ArchitecturalControls.tsx`
- `src/components/architectural-view/ArchitecturalMedia.tsx`
- `src/components/architectural-view/ArchitecturalExperience.tsx`
- `src/components/architectural-view/index.ts`
- `docs/engineering-journey/EI-02-ARCHITECTURAL-VIEW.md`

### Modified
- `src/components/manifesto/ManifestoSection.tsx` (swapped `<MiniatureModelStage />` → `<ArchitecturalExperience />` inside existing `PaperSceneFrame`)
- `src/components/motion/BrandedEntrance.tsx` (added `experienceMode` dispatch with safe static placeholder default & rollback paths)
- `src/components/motion/exhibition-entrance/config/entrancePolicy.ts` (added `EntranceExperienceMode`, default `'static-placeholder'`)
- `src/components/motion/exhibition-entrance/animation/masterEntranceTimeline.ts` (added `'embedded'` sequential mode)
- `src/components/motion/exhibition-entrance/animation/blueprintTimeline.ts` (tracked `handoffTween` for safe Replay)
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx` (forwarded `embeddedSchedule`, `embeddedFit`)
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx` (forwarded R3F `invalidate`, `embeddedSchedule`, `embeddedFit`)
- `src/components/motion/exhibition-entrance/scene/SceneCamera.tsx` (added `embeddedFit` container-based orthographic zoom)
- `src/components/motion/exhibition-entrance/hooks/useSceneReadiness.ts` (moved `onReady`/`onFailure` out of `setSnapshot` updaters into `useEffect`)

---

## 7. Verification Results

| Check | Status | Details |
|---|---|---|
| `npm run lint` (full repo, initial) | **PASS** (`0`) | Zero errors/warnings |
| Targeted `eslint` (post `useSceneReadiness.ts` fix) | **PASS** (`0`) | All 11 touched files clean |
| `npm run typecheck` | **PASS** (`0`) | Both `tsconfig.app.json` and `tsconfig.node.json` clean |
| `npm run verify:tokens` | **PASS** (`0`) | All 13 WCAG contrast assertions passed |
| Live dev server (`http://localhost:5173/`) — Card labels & caption | **PASS** | `SCALE MODEL`, `Conceptual Layout`, `ARCHITECTURAL VIEW`, exact caption, `383.94 × 239.35 px` (`16:10`) |
| Live — SVG poster → WebGL handoff | **PASS** | SVG visible during init; WebGL `<canvas>` rendered shaded 3D isometric model cleanly (`svgFirstBox: null`) |
| Live — Single-run completion | **PASS** | Settled at `COMPLETE · ARCHITECTURAL VIEW` with 100% progress bar |
| Live — Replay, Pause, Play (Resume) | **PASS** | Replay restarted `01 · BLUEPRINT`; Pause held at `02 · PLATFORM`; Play resumed through `03` → `05` → `COMPLETE` |
| Live — Scroll-away & return | **PASS** | Scrolled to `#projects` and back to `#about`; completed cleanly |
| Live — Preloader separation | **PASS** | Transient static `"RRGI EXHIBITION 2026"` + `"Skip intro"` appeared briefly at `domcontentloaded` and auto-dismissed cleanly |
| Live — Console errors (post fix) | **PASS** | **Zero** console errors on fresh reload, playback, and completion (`setState`-in-render error resolved) |
| Fullscreen native toggle | **NOT TESTED (webview limitation)** | Button rendered and clickable, but embedded browser webview ignores `requestFullscreen()`; verify in standard desktop Chrome/Edge/Firefox |
| Mobile viewport (`~390px`) & OS `prefers-reduced-motion` | **NOT TESTED live** | Layout and code paths verified statically; test on physical device / browser DevTools emulation |
| Production build (`npm run build`) | **NOT RUN** | Excluded per EI-02 Section 20 |

---

## 8. Remaining Limitations & EI-03 Readiness

- **Minor layout note observed at `1280×800`:** Because the `#about` `<aside>` is sticky with the heading above the card, the second line of the card caption dips slightly below the bottom of an `800px`-tall viewport until scrolling down past Pillar 03 (pre-existing `<aside>` height, left untouched per preservation rules).
- **Preview port `4173`:** Still serves the previous `dist/` build because EI-02 forbids running a production build.
- **Fullscreen verification:** Test native Fullscreen enter/exit (`Escape`) in a standard desktop browser during QA.
- **EI-03 Readiness:** **Ready** — Experience A (`Architectural View`) and the global entrance boundary are cleanly separated with rollback preserved. Note EI-01 blockers still apply before Blender-based asset authoring (`EI-04`–`EI-28`): **Blender** and **FFmpeg** are not installed on this machine, and the approved Scene 10 tagline still awaits confirmation.
