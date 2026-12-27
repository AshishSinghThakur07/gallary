# AN-11 — Cinematic Camera Choreography

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-11-CAMERA-CHOREOGRAPHY.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only inspector on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Projection Strategy Decision

**Selected: Option A — Single Responsive Orthographic Camera.**  
Avoids projection-switching discontinuities, preserves the miniature architectural scale-model identity, keeps framing rock-solid across desktop → narrow mobile, and plugs directly into `MasterEntranceTimeline.cameraSlot`.

## 2. Five Coordinated Shots (`config/cameraPaths.ts`)

| Shot | Window | Position | Target | Zoom× | Easing |
|---|---|---|---|---|---|
| 01 Establishing Blueprint | `0.00–0.50s` | `[13.8, 10.6, 14.0]` | `[0, 0.35, 0]` | `0.96` | `sine.inOut` |
| 02 Construction Observation | `0.50–1.80s` | `[11.8, 9.2, 12.6]` | `[0, 0.85, -0.2]` | `1.04` | `power2.inOut` |
| 03 Robotic Activity Focus | `1.80–2.70s` | `[8.4, 7.2, 10.8]` | `[-1.45, 0.92, 1.05]` | `1.18` | `power2.inOut` |
| 04 Exhibition Hero & Branding | `2.70–3.50s` | `[10.6, 8.2, 12.2]` | `[0, 1.12, 0.15]` | `1.02` | `power2.out` |
| 05 Forward Entrance Approach | `3.50–4.00s` | `[1.8, 3.8, 11.4]` | `[0, 1.25, 4.2]` | `1.62` | `power3.inOut` |

- Zero continuous 360° orbit, zero camera roll, zero shake, zero wall pass-through (Shot 05 stops well outside the Entrance Gateway at `z = 11.4` vs `z = 5.04`).
- Quality scaling via `CAMERA_TRAVEL_SCALE` (`HIGH: 1.0`, `BALANCED: 0.9`, `LOW: 0.45`, compact portrait viewport ×`0.55`).

## 3. Handoff Contracts (`CAMERA_TRANSITION_HANDOFF`)

- **AN-12 Branding Hold:** `2.70–3.50s` (`heroReveal` framing leaves clean upper negative space).
- **AN-13 Homepage Transition:** `endpointPosition: [1.8, 3.8, 11.4]`, `endpointTarget: [0, 1.25, 4.2]`, `endpointZoomMultiplier: 1.62`.

## 4. Files Created & Modified

- Created: `config/cameraPaths.ts`, `animation/cameraTimeline.ts`, `scene/camera/CinematicCameraRig.tsx`, `docs/exhibition-entrance/AN-11-CAMERA-CHOREOGRAPHY.md`.
- Modified: `ExhibitionScene.tsx`, `ExhibitionCanvas.tsx`, `dev/EnvironmentPreview.tsx`, `index.ts`.
- Verification: `npm run typecheck` + targeted ESLint reported in final response. No `npm run build` executed.
- **AN-12 Readiness:** **READY FOR AN-12** (Event Branding Reveal wired into `brandingSlot`).
