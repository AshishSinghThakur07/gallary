# AN-02 — Animation Architecture & Design Tokens

**Project:** RRGI EXHIBITION 2026  
**Target Feature:** Cinematic Isometric Exhibition Assembly (foundation only)  
**Document Path:** `docs/exhibition-entrance/AN-02-ANIMATION-FOUNDATION.md`  
**Date:** 2026-12-27  
**Status:** Completed (foundation ready — existing `BrandedEntrance.tsx` untouched and operational)

---

## 1. Architecture Decisions

- **Declarative R3F v9 Stack Selected:** Verified exact `peerDependencies` against React `19.3.1` prior to install; both `@react-three/fiber@9.8.2` (`react >=19 <19.4`) and `@react-three/drei@10.7.9` (`react ^19`, `@react-three/fiber ^9.0.0`) install cleanly with zero peer warnings and zero `--force` / `--legacy-peer-deps` flags.
- **Zero Premature Integration:** Existing `BrandedEntrance.tsx` and `RouteTransitionProvider.tsx` remain untouched and fully operational. The new entrance lifecycle and tokens are isolated under `src/components/motion/exhibition-entrance/` until the visual scene and fallbacks are built.
- **Zero Import-Time GPU Allocation:** All config, material, lighting, camera, and math modules are pure TypeScript with zero runtime `three` imports so importing tokens never initializes WebGL or expands the main bundle.
- **Branding Reuse:** `ENTRANCE_CONFIG.branding` reuses `SITE_BRAND.fullName` (`RRGI EXHIBITION 2026`), `SITE_BRAND.shortName` (`RRGI 2026`), `SITE_BRAND.edition` (`SHOWCASE`), and `MENU_EDITORIAL_META.statement` (`Where bold ideas step off the page and into the room.`) directly from `src/config/navigation.ts` — no invented tagline.

---

## 2. Dependencies Added & Reused

**Installed (AN-02):**

| Package | Version | Type | Purpose |
|---|---|---|---|
| `three` | `^0.188.0` | runtime | Procedural 3D geometry, materials, lighting & cameras |
| `@react-three/fiber` | `^9.8.2` | runtime | React 19 declarative 3D scene rendering |
| `@react-three/drei` | `^10.7.9` | runtime | Selective camera/rendering utilities in later steps |
| `@types/three` | `^0.188.0` | dev | TypeScript type definitions for Three.js |

**Reused (Already Installed):** `react@^19.3.1`, `react-dom@^19.3.1`, `gsap@^3.15.1`, `@gsap/react@^2.1.2`, `tailwindcss@^4.3.5`, `typescript@^6.0.3`, `vite@^8.4.6`.

*No unrelated dependencies were upgraded; no physics engines, post-processing libraries, or external 3D asset packs were added.*

---

## 3. Final Folder Structure

```text
src/components/motion/exhibition-entrance/
├── index.ts                      # Barrel export of all AN-02 foundation modules
├── config/
│   ├── entranceConfig.ts         # Branding, stage timings (0.0–4.0s), quality profiles, session/route/debug config
│   ├── motionTokens.ts           # Durations, GSAP easing curves, staggers (reusing src/lib/motion.ts)
│   ├── materialTokens.ts         # Brand color tokens (from tokens.css) + 8 architectural PBR presets
│   └── sceneConfig.ts            # Dimensions, 6 booths (A–F), 6 exhibits, camera presets, lighting rig
├── types/
│   ├── entrance.types.ts         # Lifecycle states, terminal/fallback reasons, profiles, config types
│   └── scene.types.ts            # Vec3, CameraPreset, MaterialPreset, LightingRigPreset, BoothConfig, ExhibitConfig
├── hooks/
│   ├── useEntranceLifecycle.ts   # Idempotent finite-state machine + reduced-motion + visibilitychange
│   └── useDeviceCapability.ts    # Non-invasive WebGL & capability tier probe (HIGH/BALANCED/LOW/SVG/STATIC)
└── utils/
    ├── animationUtils.ts         # Transition validation, stage scaling/math, safe session storage helpers
    └── sceneUtils.ts             # Pure math helpers (responsive FOV, clamped DPR, platform bounds, booth offsets)
```

Future directories (`scene/`, `animation/`, `fallback/`, `ui/`) will be created only when implemented in AN-03+.

---

## 4. Branding & Color Tokens (`materialTokens.ts`)

Extracted strictly from `src/styles/tokens.css`:
- `sceneBackground`: `#101B35` (`--palette-navy`)
- `blueprintLines`: `#F7F4EC` (`--palette-ivory`)
- `blueprintAccent` / `accentDetail` / `activeIllumination` / `brandingAccent`: `#FF8500` (`--palette-orange`)
- `secondaryAccent`: `#C93632` (`--palette-red`, selective use only)
- `exhibitionBase`: `#1A2847` (`--palette-navy-elevated`)
- `platformSurface` / `secondaryIllumination` / `brandingPrimary`: `#F7F4EC` (`--palette-ivory`)
- `boothStructure`: `#FFFFFF` (`--palette-white`)
- `exhibitPedestal`: `#EFEAE0` (`--palette-ivory-subtle`)
- `roboticComponent`: `#243354` (`--palette-navy-muted`), `roboticHighlight`: `#68717D` (`--palette-slate`), `ruleTone`: `#2B3B5E` (`--palette-navy-rule`)

---

## 5. Architectural Material Presets (8 Categories)

Defined as pure readonly data presets (zero GPU allocation at import):
1. `architecturalMatte` — booth walls (`#FFFFFF`, roughness `0.88`, metalness `0.04`)
2. `premiumIvory` — platforms & pedestals (`#F7F4EC`, roughness `0.78`, metalness `0.05`)
3. `brushedMetal` — robotic arms & mechanics (`#68717D`, roughness `0.34`, metalness `0.78`)
4. `darkIndustrial` — supports & rigging (`#243354`, roughness `0.56`, metalness `0.42`)
5. `signatureOrangeAccent` — selective architectural highlights (`#FF8500`, roughness `0.42`, emissiveIntensity `0.14`)
6. `scientificDisplay` — subtle translucent display glass (`#F7F4EC`, opacity `0.38`, transparent)
7. `blueprintLine` — technical drafting lines (`#F7F4EC`, opacity `0.42`, `toneMapped: false`)
8. `emissiveIndicator` — small activation indicator lights (`#FF8500`, emissiveIntensity `0.9`, `toneMapped: false`)

---

## 6. Motion Tokens (`motionTokens.ts`)

- **Durations (s):** `instant: 0`, `micro: 0.16`, `fast: 0.28`, `standard: 0.45`, `assembly: 0.8`, `reveal: 0.75`, `cinematic: 1.0`.
- **Easings:** `smoothEntrance: power3.out`, `mechanicalMove: power2.inOut`, `architecturalEmerge: power3.inOut`, `componentPlacement: power2.out`, `cameraAccelerate: sine.inOut`, `cameraDecelerate: expo.out`, `brandingReveal: power3.out`, `overlayExit: power2.inOut`. (Zero bounce/elastic curves.)
- **Staggers (s):** `micro: 0.05`, `structural: 0.07`, `exhibit: 0.09`, `sequentialAssembly: 0.12`.
- **Stage Schedule (0.0–4.0s target):** Blueprint (`0.0–0.5`), Platform (`0.5–1.0`), Stall Assembly (`1.0–1.8`), Scientific Exhibits (`1.8–2.5`), Lighting (`2.5–3.0`), Branding (`3.0–3.5`), Homepage Reveal (`3.5–4.0`).

---

## 7. Scene Coordinate Conventions (`sceneConfig.ts`)

- Origin `[0, 0, 0]` at platform center, `groundPlaneY = 0`.
- Platform: `13.6 × 9.6 × 0.48` world units; grid spacing `0.8`, extent `18`.
- Rear wall at `z = -4.2`, height `2.4`; main aisle width `2.8` along `z = 0`.
- Six booths mapped 1:1 to real `RRGI EXHIBITION 2026` zones:
  - Rear row (`z = -2.4`, facing `+z`): `A` Science (`x=-3.6`), `B` Technology (`x=0`), `C` Mathematics (`x=+3.6`)
  - Front row (`z = +2.4`, facing `-z`): `D` Creative Arts (`x=-3.6`, red accent), `E` Environment (`x=0`), `F` Culture & Heritage (`x=+3.6`)
- Two exhibits flagged `placedByRobot: true`: `ex-technology` (rover chassis) & `ex-mathematics` (timber pavilion).

---

## 8. Camera Presets & Constraints

5 typed presets: `establishing` (`[13.5, 10.2, 13.8]`, fov `32`), `overview` (`[10.8, 8.6, 11.4]`, fov `34`), `architecturalClose` (`[6.4, 3.8, 7.6]`, fov `36`), `forwardApproach` (`[3.2, 2.4, 7.2]`, fov `38`), `homepageHandoff` (`[0.4, 1.8, 4.6]`, fov `42`).  
Responsive FOV scaling helper (`computeResponsiveFov`) multiplies by `1.24` (`<640px`) and `1.10` (`<1024px`).

---

## 9. Rendering Quality Profiles (5 Tiers)

| Profile | WebGL | Max DPR | Shadows | Geometry | Antialias | Duration Scale |
|---|---|---|---|---|---|---|
| `HIGH` | Yes | `2.0` | Yes (`2048`) | `full` | Yes | `1.00×` |
| `BALANCED` | Yes | `1.5` | Yes (`1024`) | `simplified` | Yes | `0.85×` |
| `LOW` | Yes | `1.15` | No | `minimal` | No | `0.72×` |
| `SVG` | No | `1.0` | No | `none` | No | `0.65×` |
| `STATIC` | No | `1.0` | No | `none` | No | `0.00×` |

Probed via `detectDeviceCapability()` using WebGL availability (with immediate `WEBGL_lose_context()` cleanup so no test context lingers), `prefers-reduced-motion`, coarse pointer media query, and optional `hardwareConcurrency` / `deviceMemory` hints — zero UA sniffing or fingerprinting.

---

## 10. TypeScript Contracts & Entrance Lifecycle

- **States:** `IDLE → INITIALISING → READY → ASSEMBLING → BRANDING → TRANSITIONING → COMPLETED`, with terminal branches `SKIPPED` and `FALLBACK` (resettable only via explicit `IDLE` for intentional replays).
- **Idempotency:** `useEntranceLifecycle` guards finalization with `terminatedRef`, persists session completion safely via `try/catch`, tracks `visibilitychange`, and immediately transitions to `FALLBACK` (`reduced-motion`) if reduced motion is enabled mid-visit.
- **Strict TypeScript:** Full `readonly` config contracts, zero `any`, `verbatimModuleSyntax`-clean `import type` usage.

---

## 11. Accessibility & Performance Foundation

- Reuses existing `src/hooks/useReducedMotion.ts` (zero duplicate hook).
- `ENTRANCE_CONFIG` enforces `skipEnabled: true`, `skipKey: 'Escape'`, `bypassOnReducedMotion: true`, `defaultFallbackTier: 'SVG'`, `initTimeoutMs: 1200`, `maxDurationSec: 5.0`.
- `ENTRANCE_CONFIG.debug` is gated behind `import.meta.env.DEV` and defaults to `false`.
- Zero WebGL initialization occurs on unrelated routes or during module import.

---

## 12. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/types/entrance.types.ts`
- `src/components/motion/exhibition-entrance/types/scene.types.ts`
- `src/components/motion/exhibition-entrance/config/entranceConfig.ts`
- `src/components/motion/exhibition-entrance/config/motionTokens.ts`
- `src/components/motion/exhibition-entrance/config/materialTokens.ts`
- `src/components/motion/exhibition-entrance/config/sceneConfig.ts`
- `src/components/motion/exhibition-entrance/utils/animationUtils.ts`
- `src/components/motion/exhibition-entrance/utils/sceneUtils.ts`
- `src/components/motion/exhibition-entrance/hooks/useEntranceLifecycle.ts`
- `src/components/motion/exhibition-entrance/hooks/useDeviceCapability.ts`
- `src/components/motion/exhibition-entrance/index.ts`
- `docs/exhibition-entrance/AN-02-ANIMATION-FOUNDATION.md`

**Modified:**
- `package.json` & `package-lock.json` (added `three`, `@react-three/fiber`, `@react-three/drei`, and devDependency `@types/three`)

**Preserved Untouched:** `BrandedEntrance.tsx`, `RouteTransitionProvider.tsx`, `FoundationHomePage.tsx`, `HeroSection.tsx`, all homepage sections, routes, navigation, configs, and CSS tokens.

---

## 13. Verification Results

- `npm install` completed with `0` vulnerabilities and clean peer resolution (no `--force` / `--legacy-peer-deps`).
- Targeted `npm run typecheck` and `npx eslint src/components/motion/exhibition-entrance` — see final report below.
- **No production build (`npm run build`) executed** per AN-02 policy.

---

## 14. Remaining Decisions & AN-03 Readiness

- **Provisional values:** Platform/booth/camera dimensions in `sceneConfig.ts` are initial placeholders to refine visually in AN-05–AN-11. `eligibleRoutes: ['/']` defaults entrance playback to the homepage only (deep links remain instant). `sessionKey` reuses `exhibition_entrance_seen_v1` until launch rollout.
- **AN-03 Readiness:** **READY FOR AN-03** (lifecycle shell, `ExhibitionEntrance`, `SkipEntranceButton`, ErrorBoundary, and capability routing).
