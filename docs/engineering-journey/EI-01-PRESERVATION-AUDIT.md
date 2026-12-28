# EI-01 — Existing Animation Preservation Audit

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-01` — Existing Animation Audit, Preservation & Migration Planning  
**Date:** `2026-12-28`  
**Build Executed:** None (audit only per EI-01 rules)  
**Production Code Modified:** None  
**Files Created:** `docs/engineering-journey/EI-01-PRESERVATION-AUDIT.md`

---

## 1. Existing Animation Identification

The existing entrance experience is **not** a video file. It is a **hybrid real-time procedural WebGL 3D + GSAP + SVG fallback** system:

- **Primary Engine:** Three.js `^0.188.0`, React Three Fiber `^9.8.2`, `@react-three/drei ^10.7.9`
- **Timeline / Choreography:** GSAP `^3.15.1` (`@gsap/react ^2.1.2`)
- **UI & Typography:** React `^19.3.1`, TypeScript `~6.0.3`, Tailwind CSS v4 (`@tailwindcss/vite ^4.3.5`), Vite `^8.4.6`, `react-router-dom ^7.18.8`, `lucide-react ^1.96.0`
- **Fallback Rendering:** Standalone zero-Three.js isometric SVG (`ExhibitionEntranceSVG`) + zero-animation HTML/SVG (`StaticEntrance`)
- **Media Assets:** **Zero** `.mp4`, `.webm`, `.glb`, `.gltf`, or `.hdr` files are used by the existing animation; all geometry, signage canvas textures, and studio reflections (`PMREMGenerator` / `Lightformer`) are generated procedurally at runtime.
- **Public Entry Component:** `src/components/motion/BrandedEntrance.tsx`
- **Active Host:** `src/components/motion/RouteTransitionProvider.tsx` (wrapped around `RootLayout.tsx`, controlled by `src/hooks/useEntranceAnimation.ts`)
- **Primary Lazy 3D Entry:** `src/components/motion/exhibition-entrance/runtime/CinematicEntrance3D.tsx`
- **Primary Lazy SVG Entry:** `src/components/motion/exhibition-entrance/runtime/CinematicEntranceSVG.tsx`
- **Legacy Rollback Component:** `src/components/motion/LegacyBrandedEntrance.tsx` (short 0.94s GSAP curtain)
- **Manual Replay Entry:** `src/pages/StyleGuidePage.tsx` (`replayEntrance` from `useRouteTransition()`)

### Repository Context
- **Package Manager:** `npm 11.19.1` with `package-lock.json` (`139,729` B) on `Node v24.22.3`
- **Vite Config:** `vite.config.ts` (`@vitejs/plugin-react`, `@tailwindcss/vite`, `@` → `./src`)
- **TS Config:** `tsconfig.json` project references (`tsconfig.app.json` strict ES2022 + `tsconfig.node.json`)
- **Homepage Entry:** `src/pages/FoundationHomePage.tsx` (7 semantic sections: `#home`, `#about`, `#exhibition`, `#projects`, `#innovators`, `#programme`, `#gallery`)
- **Routing (`src/App.tsx`):** `/` renders `FoundationHomePage`; `/about`, `/exhibition`, `/programme` client-redirect (`<Navigate replace />`) to `/#about`, `/#exhibition`, `/#programme`; functional routes preserved: `/projects`, `/projects/:projectId`, `/gallery`, `/visit`, `/style-guide`, `*`

---

## 2. Source File Inventory (All 122 Tracked Files + Key Integration Files)

**Directory:** `src/components/motion/exhibition-entrance/` — **122 files, 603,510 bytes (~589 KB)** — **122/122 tracked in Git** (zero modified or untracked files inside this folder).

**Legend:**
- `PRESERVE` — Keep intact verbatim; core procedural scene, geometry, materials, signage, or source asset.
- `REUSE` — Directly reusable inside the embedded **Architectural View** experience.
- `ADAPT` — Currently coupled to fullscreen/preloader timing or missing embedded controls/invalidation; wrap or extend without deleting original behavior.
- `SEPARATE` — Preloader-only concern (fullscreen masking, sessionStorage, Escape/skip, global scroll lock, homepage readiness) that must stay decoupled from the embedded section.
- `REVIEW` — Unclear/legacy/dev-only dependency requiring confirmation before any change.

### 2.1 Root & Runtime Entry (5 files)
| Path (relative to `exhibition-entrance/`) | Bytes | Classification | Notes |
|---|---:|---|---|
| `ExhibitionCanvas.tsx` | 15,707 | `ADAPT` | Renders R3F `<Canvas>`; supports both `construction` (orthographic) and `cinematic10s` (perspective), `frameloop="demand"`, DPR clamping, context-loss listener |
| `ExhibitionScene.tsx` | 16,826 | `ADAPT` | Houses `ArchitectureGroup`, `ExhibitGroup`, `RoboticAssemblyGroup`; does not yet pass R3F `invalidate` to `createMasterEntranceTimeline` |
| `index.ts` | 7,716 | `PRESERVE` | Barrel exports (explicit note warns hosts to use subpath imports for chunk splitting) |
| `runtime/CinematicEntrance3D.tsx` | 6,764 | `SEPARATE` | Preloader adapter: hardcodes `experienceMode="cinematic10s"`, `showBlueprint={false}`, `*StartCompleted`, progress bar, `EntranceBranding`, `EntranceTransition` |
| `runtime/CinematicEntranceSVG.tsx` | 1,391 | `SEPARATE` | Preloader SVG slot adapter wired to `EntranceSlotContext` |

### 2.2 Animation Timelines (11 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `animation/blueprintTimeline.ts` | 7,957 | `REUSE` | Blueprint trace draw timeline |
| `animation/platformTimeline.ts` | 6,892 | `REUSE` | Platform foundation/deck rise timeline |
| `animation/stallAssemblyTimeline.ts` | 8,080 | `REUSE` | Pillars, walls, overhead frames assembly |
| `animation/exhibitAssemblyTimeline.ts` | 6,793 | `REUSE` | Procedural scientific exhibit assembly |
| `animation/roboticAssemblyTimeline.ts` | 9,649 | `REUSE` | Robotic pick-and-place deterministic timeline |
| `animation/lightingActivationTimeline.ts` | 5,455 | `REUSE` | Studio lighting activation |
| `animation/cameraTimeline.ts` | 4,811 | `REUSE` | Orthographic/construction camera motion |
| `animation/masterEntranceTimeline.ts` | 11,002 | `ADAPT` | Supports `construction` vs `cinematic10s` + `invalidate` callback; `construction` mode currently overlaps `robotics` (`2.0–9.2s`) and leaves `branding`/`transition` slots |
| `animation/timelineLabels.ts` | 1,135 | `REUSE` | Named timeline labels |
| `animation/brandingTimeline.ts` | 7,240 | `SEPARATE` | Screen-space preloader wordmark reveal |
| `animation/homepageTransitionTimeline.ts` | 9,279 | `SEPARATE` | Fullscreen sliding gateway homepage reveal |

### 2.3 Branding & Physical 3D Signage (9 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `branding/EntranceGateSign.tsx` | 8,082 | `PRESERVE` | Physical 3D entrance gate signage |
| `branding/ExhibitCounterLabel.tsx` | 1,736 | `PRESERVE` | Physical counter plaques |
| `branding/ExhibitionBranding.ts` | 3,972 | `PRESERVE` | Institutional signage definitions (aligned to 7 engineering themes in `bfbf040`) |
| `branding/FloorWayfinding.tsx` | 4,246 | `PRESERVE` | Floor wayfinding markers |
| `branding/PhysicalSignageText.tsx` | 2,308 | `PRESERVE` | Signage mesh renderer |
| `branding/RobotBrandDecal.tsx` | 2,325 | `PRESERVE` | Robotic arm decal |
| `branding/signageTextures.ts` | 25,975 | `PRESERVE` | Procedural canvas textures (largest single asset generator; crisp 2D text) |
| `branding/StallBackwallGraphics.tsx` | 1,931 | `PRESERVE` | Backwall graphics |
| `branding/StallHeaderSign.tsx` | 4,046 | `PRESERVE` | Overhead stall fascia signs |

### 2.4 Camera (2 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `camera/cinematicCameraConfig.ts` | 2,793 | `PRESERVE` | Perspective spline camera config (`cinematic10s`) |
| `camera/PerspectiveCameraRig.tsx` | 5,525 | `PRESERVE` | Perspective rig used in `cinematic10s` |

### 2.5 Configuration (17 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `config/accessibilityConfig.ts` | 1,098 | `SEPARATE` | Fullscreen overlay `inert` selectors & ARIA copy |
| `config/blueprintConfig.ts` | 3,465 | `REUSE` | Blueprint coordinates & timings |
| `config/brandingConfig.ts` | 3,160 | `SEPARATE` | Screen-space wordmark config; sources tagline from `MENU_EDITORIAL_META.statement` |
| `config/cameraPaths.ts` | 3,127 | `REUSE` | Construction camera path presets |
| `config/entranceConfig.ts` | 3,565 | `REVIEW` | Retains legacy `4.0s` 7-stage schedule + `QUALITY_PROFILES` (`REUSE` profiles; review schedule drift) |
| `config/entrancePolicy.ts` | 2,050 | `SEPARATE` | Rollout flags, `sessionKey: 'rrgi-exhibition-2026:entrance:v4'`, deadlines, skip label |
| `config/exhibitConfig.ts` | 4,361 | `REUSE` | Exhibit placement & animation config |
| `config/lightingConfig.ts` | 3,226 | `REUSE` | Lighting intensity presets |
| `config/materialTokens.ts` | 3,986 | `REUSE` | Deep Navy / Warm Ivory / Signature Orange PBR tokens |
| `config/motionTokens.ts` | 1,250 | `REUSE` | Shared easing tokens |
| `config/platformConfig.ts` | 4,401 | `REUSE` | Platform geometry dimensions |
| `config/responsiveConfig.ts` | 5,833 | `ADAPT` | Viewport DPR & camera fitting tuned to fullscreen viewports; verify against container width inside `PaperSceneFrame` |
| `config/roboticsConfig.ts` | 5,967 | `REUSE` | Arm joint specs & pickup/release phases |
| `config/sceneConfig.ts` | 5,895 | `REUSE` | World coordinates, Booth A–F layout, camera presets |
| `config/stallConfig.ts` | 5,412 | `REUSE` | Booth geometry parameters |
| `config/timelineConfig.ts` | 1,809 | `REVIEW` | `12.00s` V3 master schedule (authoritative for `cinematic10s`, overlaps blueprint/platform/stalls/robotics) |
| `config/transitionConfig.ts` | 2,545 | `SEPARATE` | Fullscreen sliding gateway timings (comment drift: says `9.40–10.00s` vs actual `11.40–12.00s`) |

### 2.6 Controller, Dev & Fallbacks (11 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `controller/EntranceController.tsx` | 14,778 | `SEPARATE` | Fullscreen preloader state machine, scroll lock, `inert`, Escape, bfcache, skip button |
| `controller/entranceSlotContext.ts` | 912 | `SEPARATE` | Context bridge for lazy preloader slots |
| `controller/entranceStateMachine.ts` | 3,889 | `SEPARATE` | Pure lifecycle transitions & tier downgrade logic |
| `dev/EnvironmentPreview.tsx` | 32,267 | `REVIEW` | DEV-only inspector lazy-loaded by `StyleGuidePage.tsx` |
| `fallback/animation/svgEntranceTimeline.ts` | 10,930 | `REUSE` | Lightweight isometric SVG build animation |
| `fallback/config/svgSceneConfig.ts` | 3,310 | `REUSE` | SVG stage definitions & renderer mode types |
| `fallback/ExhibitionEntranceSVG.tsx` | 5,018 | `ADAPT` | Reusable inside `Architectural View` as zero-WebGL / reduced-motion fallback (currently wired for preloader auto-play) |
| `fallback/scene/SVGExhibitionLayers.tsx` | 17,288 | `REUSE` | Crisp isometric vector pavilion layers |
| `fallback/StaticEntrance.tsx` | 2,856 | `SEPARATE` | Fullscreen static branding fallback |
| `fallback/SVGExhibitionScene.tsx` | 2,786 | `REUSE` | SVG scene wrapper |
| `fallback/utils/isometricProjection.ts` | 2,839 | `REUSE` | 2D isometric projection helpers |

### 2.7 Hooks (11 files)
| Path | Bytes | Classification | Notes |
|---|---:|---|---|
| `hooks/useDeviceCapability.ts` | 3,012 | `REUSE` | WebGL/tier detection |
| `hooks/useEntranceEligibility.ts` | 2,230 | `SEPARATE` | Route & session eligibility check |
| `hooks/useEntranceLifecycle.ts` | 5,425 | `REVIEW` | Check whether still referenced outside `index.ts` |
| `hooks/useEntranceTimeout.ts` | 3,315 | `SEPARATE` | Init + total fail-open deadline timers |
| `hooks/useEntranceTransition.ts` | 4,704 | `SEPARATE` | Preloader-to-homepage transition hook |
| `hooks/useFocusRestoration.ts` | 1,766 | `SEPARATE` | Modal/preloader focus restore |
| `hooks/useHomepageReadiness.ts` | 2,890 | `SEPARATE` | Checks homepage DOM readiness under mask |
| `hooks/usePageVisibility.ts` | 840 | `REUSE` | Pauses playback when tab hidden |
| `hooks/useResponsiveScene.ts` | 3,060 | `ADAPT` | Uses window viewport; should adapt to container `ResizeObserver` for embedded frame |
| `hooks/useSceneReadiness.ts` | 4,245 | `REUSE` | Renderer/camera/first-frame readiness tracker |
| `hooks/useViewportDimensions.ts` | 2,736 | `SEPARATE` | Window viewport dimensions |

### 2.8 3D Scene Modules (38 files)
| Group / Paths | Count | Total Bytes | Classification |
|---|---:|---:|---|
| `scene/blueprint/` (`BlueprintBoothLayout.tsx`, `BlueprintGrid.tsx`, `BlueprintMarkers.tsx`, `BlueprintOutline.tsx`, `BlueprintScene.tsx`, `BlueprintWalkway.tsx`) | 6 | 17,931 | `REUSE` |
| `scene/platform/` (`ArchitecturalDeck.tsx`, `BoothFoundations.tsx`, `CentralWalkway.tsx`, `EntranceThreshold.tsx`, `ExhibitionFloor.tsx`, `ExhibitionPlatform.tsx`, `FoundationBase.tsx`, `PlatformEdgeDetails.tsx`) | 8 | 22,874 | `REUSE` |
| `scene/stalls/` (`EntranceGateway.tsx`, `ExhibitionBooth.tsx`, `ExhibitionStalls.tsx`) | 3 | 21,004 | `REUSE` |
| `scene/exhibits/` (`CircuitBoardExhibit.tsx`, `ComputingExhibit.tsx`, `RenewableEnergyExhibit.tsx`, `RoboticsExhibit.tsx`, `SatelliteExhibit.tsx`, `ScientificExhibits.tsx`, `SmartInfrastructureExhibit.tsx`) | 7 | 25,277 | `REUSE` |
| `scene/robotics/` (`PickupStation.tsx`, `PlacementObject.tsx`, `RoboticArm.tsx`, `RoboticAssembly.tsx`) | 4 | 27,693 | `REUSE` |
| `scene/lighting/` (`ExhibitionLighting.tsx`, `StudioReflections.tsx`) | 2 | 9,177 | `REUSE` |
| `scene/camera/CinematicCameraRig.tsx` | 1 | 3,905 | `REUSE` |
| `scene/FoundationLighting.tsx`, `scene/SceneBoundaries.tsx`, `scene/SceneCamera.tsx`, `scene/SceneEnvironment.tsx`, `scene/SceneGround.tsx` | 5 | 13,107 | `REUSE` |
| `scene/DevRendererStats.tsx`, `scene/ValidationObjects.tsx` | 2 | 4,100 | `REVIEW` (DEV-only) |

### 2.9 Transition, Types, UI & Utilities (18 files)
| Group / Paths | Count | Classification | Notes |
|---|---:|---|---|
| `transition/ArchitecturalMask.tsx`, `transition/EntranceTransition.tsx` | 2 | `SEPARATE` | Fullscreen sliding Deep Navy gateway doors |
| `ui/EntranceBranding.tsx`, `ui/SkipEntranceButton.tsx` | 2 | `SEPARATE` | Fullscreen wordmark overlay & bottom-right skip control |
| `types/entrance.types.ts`, `types/scene.types.ts` | 2 | `REUSE` | Shared type definitions |
| `types/transition.types.ts` | 1 | `SEPARATE` | Preloader exit handoff refs |
| `utils/animationUtils.ts`, `utils/blueprintGeometry.ts`, `utils/cameraFit.ts`, `utils/platformGeometry.ts`, `utils/renderingUtils.ts`, `utils/roboticKinematics.ts`, `utils/sceneBounds.ts`, `utils/sceneUtils.ts`, `utils/stallGeometry.ts` | 9 | `REUSE` | Pure procedural geometry, IK, disposal, and context-loss helpers |
| `utils/accessibilityUtils.ts`, `utils/sessionStorageUtils.ts` | 2 | `SEPARATE` | Temporary background `inert` isolation & versioned `sessionStorage` persistence |

### 2.10 External Integration & Destination Files
| File | SHA-256 (first 16 hex) | Classification | Role |
|---|---|---|---|
| `src/components/motion/BrandedEntrance.tsx` | `2464654BC54A775E` | `ADAPT` | Global entrance switch boundary (EI-29) |
| `src/components/motion/LegacyBrandedEntrance.tsx` | `2550350B3299AA47` | `PRESERVE` | One-flag rollback fallback |
| `src/components/motion/RouteTransitionProvider.tsx` | — | `PRESERVE` | Hosts `BrandedEntrance` + `PageTransition` + `isEntranceActive` context |
| `src/hooks/useEntranceAnimation.ts` | — | `ADAPT` | First-visit / hard-reload / replay state (docstring says `v1`, actual key `v4`) |
| `src/components/manifesto/ManifestoSection.tsx` | — | `ADAPT` | Hosts **Architectural View — Scale Model** inside Section `02` (`#about`) |
| `src/components/internal-exhibition/PaperSceneFrame.tsx` | `B959E781D8FA0629` | `REUSE` | Exact presentation frame (`Scale Model`, `Conceptual Layout`, `Architectural View`) |
| `src/components/internal-exhibition/ScrollSceneController.tsx` | `866BAB00AB5D5AEA` | `REVIEW` | Existing `IntersectionObserver` wrapper (`frameloop="always"`, no Replay/Fullscreen) |
| `src/components/internal-exhibition/scenes/MiniatureModelScene.tsx` | `21301F33E818712C` | `PRESERVE` | Current 6-box conceptual stub (leave on disk unreferenced after EI-02 until cleanup) |
| `src/components/internal-exhibition/StaticSceneFallback.tsx` | — | `REUSE` | Fallback plate inside `PaperSceneFrame` |

### Key Checksums (`exhibition-entrance/` core)
- `ExhibitionCanvas.tsx`: `5F5464B3E8A9FF88`
- `ExhibitionScene.tsx`: `77CA5A0CA96E0C72`
- `runtime/CinematicEntrance3D.tsx`: `BE43490357660A6F`
- `runtime/CinematicEntranceSVG.tsx`: `54227EBE59B398C7`
- `controller/EntranceController.tsx`: `22C6D9CB9D1AD3D6`
- `config/entrancePolicy.ts`: `4CA0B252B7828813`
- `config/timelineConfig.ts`: `2199976E63EDA1BC`

---

## 3. Asset Inventory (`public/`)

| File | Bytes | SHA-256 (first 16 hex) | Used By Existing Animation? |
|---|---:|---|---|
| `public/favicon.svg` | 578 | `7682A1D7F8C5A45D` | No (site favicon) |
| `public/images/category-culture-placeholder.jpg` | 690,613 | `B35476FBDD813ACD` | No |
| `public/images/category-environment-placeholder.jpg` | 721,347 | `237D27BBFC83D487` | No |
| `public/images/category-technology-placeholder.jpg` | 665,775 | `2CBBAD2D9DAAEB2F` | No |
| `public/images/hero-exhibition-placeholder.jpg` | 629,633 | `ECD09640409C7449` | No |
| `public/images/manifesto-creativity-placeholder.jpg` | 608,282 | `CE130F846A39474F` | No |
| `public/images/manifesto-curiosity-placeholder.jpg` | 667,497 | `7FE340877A1A7B5D` | No |

No `public/videos/`, `public/models/`, or `public/media/` directories exist. Existing animation has **zero external media files** to duplicate or migrate.

---

## 4. Current Playback Architecture

1. **Trigger:** `RootLayout` wraps app in `RouteTransitionProvider` → `useEntranceAnimation()` evaluates `ENTRANCE_POLICY.enabled`, route `'/'`, `prefers-reduced-motion`, `isReloadNavigation()` (clears marker on hard reload so it replays), and `sessionStorage['rrgi-exhibition-2026:entrance:v4']`.
2. **Boundary:** `BrandedEntrance` lazy-loads `CinematicEntrance3D` (or `CinematicEntranceSVG` on fallback) inside `EntranceController`.
3. **Lifecycle:** `EntranceController` transitions `INITIALISING → READY → PLAYING → TRANSITIONING → COMPLETED` (or `SKIPPED` / `BYPASSED` / `FAILED_OPEN` / `FALLBACK`), with `initTimeoutMs: 3000`, `totalDeadlineMs: 17000`, `svgDeadlineMs: 4800`.
4. **3D Runtime:** `CinematicEntrance3D` mounts `ExhibitionCanvas` (`experienceMode="cinematic10s"`, `frameloop="always"`, `showBlueprint={false}`, pre-built lit pavilion, perspective spline camera, 7.20s robotics sequence, 1.00s branding hold, 0.60s sliding gateway transition → total `12.00s`).
5. **Known Production Chunks** (from prior build prior to EI-01):
   - `CinematicEntrance3D` (`~137.88 kB` / `35.14 kB` gzip)
   - `CinematicEntranceSVG` (`~16.72 kB` / `4.70 kB` gzip)
   - `EntranceBranding` (`~15.64 kB` / `4.93 kB` gzip)
6. **Resource Disposal:** `MasterEntranceController.dispose()` detaches externally owned slot timelines (`cameraSlot`, `brandingSlot`, `transitionSlot`) and kills the master timeline; `ExhibitionCanvas` detaches WebGL context-loss listeners on unmount. R3F automatically tears down the WebGL context on unmount.

---

## 5. Global Coupling Findings

| Coupling Point | Where | Must Isolate for Architectural View? |
|---|---|---|
| Fullscreen `fixed inset-0 z-[var(--z-entrance)]` | `EntranceController.tsx` | **YES** — do not use `EntranceController` for embedded view |
| `body` & `html` `overflow: hidden` scroll lock | `EntranceController.tsx` | **YES** — embedded view must never lock page scroll |
| Temporary `inert` on `#main-content` / header / footer | `EntranceController.tsx` + `accessibilityConfig.ts` | **YES** — embedded view stays passive inside `<aside>` |
| `sessionStorage` (`v4`) + `isReloadNavigation()` | `useEntranceAnimation.ts` + `sessionStorageUtils.ts` | **YES** — embedded view must replay independently of session state |
| Document-level `keydown` (`Escape`) & Skip button | `EntranceController.tsx` + `SkipEntranceButton.tsx` | **YES** — Escape should only exit fullscreen when fullscreen is active |
| `pageshow` bfcache bypass & homepage readiness | `EntranceController.tsx` + `useHomepageReadiness.ts` | **YES** — irrelevant inside Section `02` |
| `EntranceBranding` + `ArchitecturalMask` sliding doors | `CinematicEntrance3D.tsx` | **YES** — never show fullscreen wordmark/doors over the page |
| Window viewport sizing (`useResponsiveScene`) | `hooks/useResponsiveScene.ts` | **YES** — adapt to container dimensions inside `PaperSceneFrame` |
| `frameloop="always"` vs demand-mode `invalidate()` | `CinematicEntrance3D.tsx` / `ExhibitionScene.tsx` | **YES** — wire `invalidate()` so GPU drops idle when assembly finishes |
| Dual-playback risk | `ManifestoSection.tsx` vs `BrandedEntrance.tsx` | **YES** — gate embedded mount on `!isEntranceActive` from `useRouteTransition()` |

---

## 6. Architectural View Destination (Verified)

- **Location:** `src/components/manifesto/ManifestoSection.tsx` (lines 218–240, left sticky `<aside>` inside Section `02 / #about`)
- **Wrapper:** `src/components/internal-exhibition/PaperSceneFrame.tsx`
- **Verified Exact Labels:**
  - `stampLabel`: `"Scale Model"`
  - `stampSublabel`: `"Conceptual Layout"`
  - `metaRight` (default prop): `"Architectural View"`
  - `caption`: `"Conceptual architectural miniature illustrating the six-zone atrium layout."`
- **Styling & Geometry:**
  - `tone="white"`, `layered={true}`, `foldedCorner={false}`, `interactive={true}`
  - Inner panel: `aspect-[16/10]`, `rounded-[2px]`, `border-[#B8BDC5]`, `overflow-hidden`, `relative w-full`
  - Hover/focus presentation inherited from `PaperFrame`
- **Current Content:** Lazy-loaded `MiniatureModelStage` (`MiniatureModelScene.tsx`, 125 lines, 6 simple boxes on a plinth) inside `ScrollSceneController` (`IntersectionObserver` with `rootMargin: '180px 0px'`, `frameloop="always"`, fallback `StaticSceneFallback`).
- **Action for EI-02:** Replace the inner child inside the existing `PaperSceneFrame` (no duplicate section anywhere). Keep heading, stamp, aspect ratio, border, typography, and caption untouched.

---

## 7. Required Migration Changes (For EI-02, Not Executed Yet)

1. Create `src/components/architectural-view/` (`ArchitecturalExperience.tsx`, `ArchitecturalMedia.tsx`, `ArchitecturalControls.tsx`) and `src/config/architecturalExperience.ts`.
2. Mount `ExhibitionCanvas` in **`experienceMode="construction"`** (orthographic isometric view: `Blueprint → Platform → Booths → Exhibits`, optional settled lighting/robotic state) **without** `EntranceController`, `EntranceBranding`, or `EntranceTransition`.
3. Add a dedicated sequential embedded timeline adapter (avoid overlapping `robotics` over `stalls`/`exhibits`) and wire R3F `invalidate()` inside `ExhibitionScene.tsx` so `frameloop="demand"` renders smoothly during playback and hits **0 continuous GPU frames** after settling.
4. Gate mount/playback with `IntersectionObserver` (`threshold: 0.2`, `rootMargin: '0px'` to play, pause on exit) **and** `!useRouteTransition().isEntranceActive` (zero overlap with active preloader).
5. Provide accessible **Replay** and **Fullscreen** controls in `ArchitecturalControls.tsx` (using standard Fullscreen API with clean Escape handling and fallback).
6. Support `prefers-reduced-motion` (show completed static resting frame or `ExhibitionEntranceSVG` / `StaticSceneFallback` without motion) and WebGL error/context-loss fallback (`ExhibitionEntranceSVG`).
7. Leave `MiniatureModelScene.tsx` untouched on disk (unreferenced) so rollback is trivial.

---

## 8. Preservation Strategy

- **Git Tracking:** All 122 files in `src/components/motion/exhibition-entrance/` are cleanly tracked in Git at commit `c7955f9` (recent preservation commits: `a95b144`, `fe97327`, `bfbf040`).
- **Pre-existing Working Tree Modifications (Preserved Untouched):**
  - 19 modified tracked files (including `HeroSection.tsx`, `ManifestoSection.tsx`, `PaperSceneFrame.tsx`, `ProgrammeTimeline.tsx`, `InteractiveExhibition.tsx`, `tokens.css`, etc.)
  - 5 untracked entries (`docs/interactive-exhibition/ENGINEERING-ILLUSTRATIONS-FINAL-AUDIT.md`, `src/components/engineering-illustrations/`, `src/components/footer/`, `src/components/layout/SectionHeader.tsx`, `src/components/motion/resonance-field/`)
- **Zero Deletion / Zero Overwrite:** No files in `exhibition-entrance/`, `public/images/`, or `LegacyBrandedEntrance.tsx` will be deleted, moved, or destructively modified. Because all 122 files are tracked cleanly in Git and zero large binary assets exist for the entrance, no duplicate backup copy is needed inside the bundle.

---

## 9. Rollback Strategy

- **EI-02 rollback:** Revert the 3-line swap inside `ManifestoSection.tsx` back to `<MiniatureModelStage />` (kept on disk).
- **EI-29 preloader rollback:** Introduce an explicit policy switch in `entrancePolicy.ts`:
  - `'engineering-journey'` (new preloader once completed)
  - `'exhibition-assembly'` (current `CinematicEntrance3D` 12s preloader)
  - `'legacy'` (`LegacyBrandedEntrance`)
  - `'disabled'` (instant bypass)
- **Git safety:** Existing commits (`c7955f9` and earlier) serve as clean baseline evidence for `exhibition-entrance/`. Never reset, force-push, or commit unrelated modified files.

---

## 10. Blender Availability

- `blender` on `PATH`: **NOT FOUND**
- Windows paths checked (all absent):
  - `C:\Program Files\Blender Foundation`
  - `C:\Program Files (x86)\Blender Foundation`
  - `%LOCALAPPDATA%\Programs\Blender Foundation`
  - `%LOCALAPPDATA%\Programs\Blender`
  - `C:\Program Files (x86)\Steam\steamapps\common\Blender`
  - `C:\Users\ASUS\scoop\apps\blender`
  - `D:\Blender`
- Standalone `Python 3.11` (`C:\Users\ASUS\AppData\Local\Programs\Python\Python311\python.exe`) and `py.exe` are installed; **Blender Python (`bpy`) is unavailable** until Blender is installed.
- `winget` is available (`C:\Users\ASUS\AppData\Local\Microsoft\WindowsApps\winget.exe`) if the user chooses to install Blender 4.x+.
- **Blocker status:** Pre-rendered Blender Eevee scenes cannot be executed or verified visually until Blender is installed (or the project chooses an in-browser R3F/Three.js alternative).

---

## 11. FFmpeg Availability

- `ffmpeg` on `PATH`: **NOT FOUND**
- `ffprobe` on `PATH`: **NOT FOUND**
- Common Windows locations checked (all absent): `C:\ffmpeg`, `C:\Program Files\ffmpeg`, `C:\Users\ASUS\scoop\apps\ffmpeg`, `D:\ffmpeg`.
- **Blocker status:** Encoding/compressing rendered frame sequences into desktop `1920×1080` and mobile `1080×1920` WebM (VP9/AV1) + MP4 (H.264) cannot run until FFmpeg is installed (also installable via `winget`).

---

## 12. Proposed New Architecture (No Empty Directories Created Yet)

```text
src/components/
  architectural-view/                # Experience A — Embedded preserved exhibition assembly (EI-02)
    ArchitecturalExperience.tsx      # IO + !isEntranceActive + fullscreen + replay orchestration
    ArchitecturalMedia.tsx           # ExhibitionCanvas (construction mode, demand frameloop) + SVG fallback
    ArchitecturalControls.tsx        # Minimal Replay | Fullscreen controls
  engineering-intro/                 # Experience B — New 10-scene preloader (EI-03 → EI-29)
    EngineeringIntro.tsx             # Public entry swapped inside BrandedEntrance.tsx at EI-29
    EngineeringVideo.tsx             # Responsive <video> (desktop 16:9 / mobile 9:16, WebM+MP4, muted)
    EngineeringIntroController.tsx   # First-visit/reload, skip, timeout, reduced-motion, poster fallback
    EngineeringIntroControls.tsx     # Minimal Skip intro + optional Watch Full 18s replay

src/config/
  architecturalExperience.ts         # Sequential blueprint→platform→stalls→models timings & defaults
  engineeringIntro.ts                # Video paths, short/full durations, approved event identity & tagline

cinematics/
  engineering-journey/               # Offline source (outside Vite public/ bundle!)
    blender/
    scripts/
    assets/
    previews/
    exports/

public/media/engineering-journey/    # ONLY final compressed WebM/MP4 + poster frames (EI-28)
```

### Approved Event Identity & Tagline Flag
- **Official name (`src/config/navigation.ts:19`):** `RRGI EXHIBITION 2026`
- **Verified tagline (`src/config/navigation.ts:118`, `MENU_EDITORIAL_META.statement`):** `"Where bold ideas step off the page and into the room."` (currently used by `BRANDING_CONFIG` and `ENTRANCE_CONFIG`).
- **Note:** `"Ideas Beyond Boundaries"` is currently only Section `02`'s chapter label (`navigation.ts:44`), **not** the approved global event tagline. Confirm before `EI-26` whether Scene 10 should use `"Where bold ideas step off the page and into the room."`, switch to `"Ideas Beyond Boundaries."`, or omit the tagline.

---

## 13. Performance & Hardware Considerations

Verified development machine specs:
- **CPU:** `13th Gen Intel(R) Core(TM) i5-13420H` (`8` cores / `12` threads)
- **GPU:** **`Intel(R) UHD Graphics`** (integrated GPU, `~2 GB` reported `AdapterRAM`, driver `32.0.101.7076`)
- **RAM:** `15.6 GB`

Engineering implications:
- **For Blender (`EI-04`–`EI-28`):** Favor **Eevee** (avoid Cycles for routine iterations), shared procedural materials, low-poly bevelled mechanical silhouettes, capped sample counts (`16–32` during development previews at `640×360` or `960×540`), baked/simple contact lighting, no high-res image textures, and reserve `1920×1080` / `1080×1920` 30 FPS final renders strictly for **EI-28**.
- **For Embedded WebGL (`EI-02`):** Use `frameloop="demand"` with `invalidate()` bound to GSAP `onUpdate`, cap DPR (`1.0–1.5`), pause automatically when scrolled out of view, and stop rendering completely after assembly settles (`0` background frames).
- **For Browser Video (`EI-28`–`EI-29`):** Keep compressed short entrance (`7–9s`) aggressively small (target `< 2–3 MB` desktop / `< 2 MB` mobile WebM+MP4) with `preload="metadata"` or lazy source selection by viewport orientation so mobile never downloads desktop video. Avoid putting raw `.blend`, PNG frames, or uncompressed masters inside `public/`.

---

## 14. Implementation Blockers

1. **Blender not installed** — blocks offline `.blend` / `bpy` scene authoring, previews, and Eevee rendering for `EI-04`–`EI-28` (unless the user installs Blender 4.x+ or selects an in-browser R3F/Three.js fallback).
2. **FFmpeg / FFprobe not installed** — blocks frame-sequence encoding, WebM/MP4 compression, and bitrate/duration probing for `EI-28`.
3. **Tagline confirmation needed before `EI-26`** — `"Where bold ideas step off the page and into the room."` vs. `"Ideas Beyond Boundaries."` vs. omitted.
4. **Embedded timeline decoupling needed in `EI-02`** — `ExhibitionScene.tsx` must forward R3F `invalidate` to `createMasterEntranceTimeline`, and `experienceMode="construction"` needs a clean sequential embedded schedule (no fullscreen branding/doors).

*(None of blockers 1–3 prevent starting `EI-02`.)*

---

## 15. EI-02 Readiness

**Ready to proceed with `EI-02` upon your approval.**

- All 122 existing `exhibition-entrance/` files are verified intact and tracked cleanly in Git.
- Exact `Architectural View — Scale Model` host (`ManifestoSection.tsx` + `PaperSceneFrame.tsx`) is mapped.
- Zero external tools (no Blender, no FFmpeg) are needed for `EI-02`.
- Pre-existing unrelated edits in the working tree are cataloged and preserved.
