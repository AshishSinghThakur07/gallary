# AN-10 — Unified GSAP Master Animation Timeline

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-10-MASTER-TIMELINE.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only Master Inspector on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Master Timeline Architecture (`masterEntranceTimeline.ts`)

Single authoritative GSAP timeline inside `ExhibitionScene.tsx` driving every stage via normalized `[0..1]` progress proxies feeding each stage controller's `.seek()` method. Guarantees **100% deterministic scrubbing, replay, reset, pause/resume, and immediate completion** with zero reparenting bugs.

## 2. Implemented Schedule & Named Labels (`timelineConfig.ts`, `timelineLabels.ts`)

| Global Time | Stage | Label | Overlap / Notes |
|---|---|---|---|
| `0.00–0.50s` | Blueprint | `blueprint:start` → `complete` | Grid + perimeter + booths + walkway + markers |
| `0.50–1.00s` | Platform | `platform:start` → `complete` | Triggers `blueprint.fadeForPlatformHandoff(0.32)` |
| `1.00–1.80s` | Stalls | `stalls:start` → `complete` | Rear → front booths + gateway |
| `1.45–2.70s` | Robotics | `robot:approach` → `grip` → `transfer` → `release` → `complete` | Overlaps stalls finish, exhibits & early lighting |
| `1.80–2.50s` | Exhibits | `exhibits:start` → `complete` | 6 procedural scientific exhibits |
| `2.50–3.00s` | Lighting | `lighting:start` → `complete` | Quiet construction → activated exhibition |
| `3.00–3.50s` | Branding Slot | `branding:start` → `complete` | Reserved for **AN-12** |
| `3.50–4.00s` | Transition Slot | `transition:start` → `complete` | Reserved for **AN-11 / AN-13** |

## 3. Extension Slots

`MasterTimelineStages` reserves clean optional `cameraSlot`, `brandingSlot`, and `transitionSlot` properties so AN-11, AN-12, and AN-13 plug directly into the master playhead without refactoring assembly choreography.

## 4. Development Master Inspector (`EnvironmentPreview.tsx`)

Accessible at **`http://localhost:5173/style-guide`** (DEV only):
- `Play Master`, `Pause`, `Resume`, `Complete All`, `Reset`, `Slow (0.25×)`
- Scrub-safe progress range slider (`0%–100%`)
- Named Stage Jump buttons (`BLUEPRINT`, `PLATFORM`, `STALLS`, `EXHIBITS`, `ROBOTICS`, `LIGHTING`)
- `AN-09 Lighting`, `Pivots`, `Orbit` toggles, and `HIGH`/`BALANCED`/`LOW` switcher

## 5. Files Created & Modified

- Created: `animation/timelineLabels.ts`, `config/timelineConfig.ts`, `animation/masterEntranceTimeline.ts`, `docs/exhibition-entrance/AN-10-MASTER-TIMELINE.md`.
- Modified: `ExhibitionScene.tsx`, `ExhibitionCanvas.tsx`, `dev/EnvironmentPreview.tsx`, `index.ts`.
- Verification: `npm run typecheck` + targeted ESLint reported in final response. No `npm run build` executed.
- **AN-11 Readiness:** **READY FOR AN-11** (Camera Choreography plugged into `cameraSlot`).
