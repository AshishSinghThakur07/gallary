# AN-07 — Procedural Scientific & Technology Exhibits

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-07-SCIENTIFIC-EXHIBITS.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Exhibit Collection (Illustrative Animation Themes)

Mounted inside `ExhibitGroup` strictly on `EXHIBIT_ATTACHMENTS[boothId]` pedestal surfaces:

| Booth | Component | Scale | Illustrative Theme | Key Assembly Motion |
|---|---|---|---|---|
| A | `RoboticsExhibit` | `0.82` | Robotics & Automation | Turret base → torso → struts → indicator *(sensor slot reserved for AN-08)* |
| B | `RenewableEnergyExhibit` | `0.84` | Renewable Energy | Tray → tower & nacelle → 3-blade rotor brief spin settle → solar panel & storage |
| C | `SatelliteExhibit` | `0.76` | Space Technology | Mount stem → bus body → unfolding twin solar wings (`±0.44π → 0`) → dish |
| D | `CircuitBoardExhibit` | `0.88` | Electronics | Substrate → socket & ICs → orange traces *(CPU package reserved for AN-08)* |
| E | `SmartInfrastructureExhibit` | `0.72` | Smart Infrastructure | Civil tray → twin towers & bridge deck → diagonal stay cables → civic block |
| F | `ComputingExhibit` | `0.82` | AI & Computing | Rack base → chassis → 3 sliding hardware blades → translucent processor node |

## 2. Robotic Placement Preparation (`ROBOTIC_PLACEMENT_TARGETS`)

Exported from `config/exhibitConfig.ts` for AN-08 (zero double-animation):
- **`target-sensor-module`** (Booth A): Robot Sensor Housing (`[0.22, 0.12, 0.18]`), staging pickup near aisle → top turret mount.
- **`target-cpu-module`** (Booth D): Processor Package (`[0.24, 0.055, 0.24]`), staging pickup → PCB central socket.

## 3. Shared Materials & Optimization

`ScientificExhibits.tsx` allocates and disposes 8 shared materials once across all 6 exhibits (`darkIndustrial`, `ivory`, `brushedMetal`, `orange`, `solarPanel`, `pcbSubstrate`, `glassDisplay`, `indicator`). Zero downloaded models or textures.

Quality scaling via `EXHIBIT_QUALITY_DETAILS`:
- `HIGH`: Fine details, procedural traces/cables, brief turbine rotation settle, shadows enabled.
- `BALANCED`: Same visual silhouettes & secondary motion, exhibit shadows off (`receiveShadows` on).
- `LOW`: Essential recognizable silhouettes only; fine details, traces/cables, secondary motion, and shadows omitted.

## 4. GSAP Exhibit Timeline (`0.00–0.70s` local / `1.80–2.50s` global)

- Bases (`0.00–0.18s`, `power2.out`)
- Primary bodies (`0.08–0.32s`, `power3.out`)
- Deployments / unfolding / blade slide-in (`0.18–0.45s`, `power3.out` / `power2.out`)
- Secondary components & brief turbine spin (`0.30–0.58s`, `power3.out` / `power2.out`, settles cleanly — zero continuous loop)
- Status indicators (`0.50–0.70s`, `power2.out`)

## 5. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/config/exhibitConfig.ts`
- `src/components/motion/exhibition-entrance/animation/exhibitAssemblyTimeline.ts`
- `src/components/motion/exhibition-entrance/scene/exhibits/RoboticsExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/RenewableEnergyExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/SatelliteExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/CircuitBoardExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/SmartInfrastructureExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/ComputingExhibit.tsx`
- `src/components/motion/exhibition-entrance/scene/exhibits/ScientificExhibits.tsx`
- `docs/exhibition-entrance/AN-07-SCIENTIFIC-EXHIBITS.md`

**Modified:**
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx` (`Play Full (BP → Exhibits)`, `Play Exhibits Only`, `Complete All`, `Robot Targets` wireframe toggle)
- `src/components/motion/exhibition-entrance/index.ts`

## 6. Verification & Readiness

- TypeScript & targeted ESLint results reported in the final response.
- **No production build (`npm run build`) executed** per AN-07 policy.
- Live WebGL visual inspection available at **`http://localhost:5173/style-guide`** (DEV only); built-in webview browser remained disconnected after the earlier restart.
- **AN-08 Readiness:** **READY FOR AN-08** (Articulated Robotic Assembly arms consuming `ROBOTIC_PLACEMENT_TARGETS`).
