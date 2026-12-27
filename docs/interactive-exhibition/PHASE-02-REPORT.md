# RRGI EXHIBITION 2026 — Phase 02 Completion Report (IE-05 to IE-11)

## 1. Summary

All seven engineering stall demonstrations inside the connected Phase 01 exhibition hall are now implemented, deterministically driven by **one authoritative GSAP animation clock**, and paired with synchronized local camera choreography plus a minimal working playback bar (`Play/Pause`, `Replay`, `Previous/Next`, timeline scrubber, and `0.5× / 1× / 1.5× / 2×` speed selector).

- **Total demonstration duration:** `61 seconds` (`8+10+9+8+9+8+9s`)
- **Concurrent active demonstrations:** Maximum `1` (the six inactive stalls hold clean, meaningful final assembled states)
- **WebGL canvases:** `1` (lazy-loaded via `ExhibitionCanvas.tsx`)
- **Preloader isolation:** Zero modifications to `src/components/motion/exhibition-entrance/`

---

## 2. Shared Deterministic Architecture

- `animation/demoMath.ts` — Pure math/easing/interpolation utilities (`clamp01`, `range01`, `easeOutCubic`, `easeInOutCubic`, `lerp`, `lerpVec3`, `localToWorld`). Zero side effects.
- `animation/demoCameraPaths.ts` — Stall-local choreographed camera trajectories (`local Z >= 2.08`) converted dynamically into world space via each stall's transform.
- `animation/demoMetadata.ts` — Secondary physical labels, timed phase readouts, and educational disclaimer notes per discipline.
- `controller/exhibitionController.ts` — Upgraded authoritative GSAP clock (`demoTimeRef.current` read directly by R3F `useFrame` at 60 FPS with zero per-frame React re-renders; throttled ~12 Hz snapshots update UI progress slider). Full active contract: `selectTheme`, `focusTheme`, `nextTheme`, `previousTheme`, `resetCamera`, `play`, `pause`, `resume`, `replay`, `reset`, `seek`, `setPlaybackRate`, `getDemoTimeRef`, `destroy`.
- `camera/ExhibitionCameraRig.tsx` — Frame-rate-independent damped camera tracking following `evaluateDemoCamera(theme, demoTimeRef.current)` in stall mode and overview framing in overview mode; invalidates `frameloop="demand"` strictly while moving or playing.

---

## 3. Seven Implemented Engineering Demonstrations

| Module | Zone | Slug | Duration | Key Models & Deterministic Animation |
|---|---|---|---:|---|
| IE-05 | 01 | `computing-ai` | 8s | Multilayer motherboard `CanvasTexture`, LGA socket, vertical CPU alignment & insertion (`2.4–3.8s`), hinged retention latch, finned aluminium cooler + spinning fan (`3.8–4.8s`), 4 RAM DIMMs, PCIe slots, chipset, VRM caps, 3-unit server rack sequential LEDs (`4.8–6.0s`), conceptual `INPUT → PROCESSING → OUTPUT` monitor (`6.0–7.0s`). |
| IE-06 | 02 | `robotics-mechatronics` | 10s | Independent articulated 5-axis industrial arm, analytical 2-link elbow-up IK (`roboticsKinematics.ts`), bolted base, servo housings, flush parallel-jaw gripper, intake tray, placement jig, conveyor bed, deterministic object attachment (`at-pickup` → `attached-to-gripper` → `at-placement`). |
| IE-07 | 03 | `mechanical-engineering` | 9s | Cutaway inline 4-cylinder engine block, controlled exploded view (`1.3–2.8s` out / `2.8–4.2s` reassemble along assembly axes), exact slider-crank reciprocation (`[0, π, π, 0]` firing order), flywheel, extruded `18:12` meshing spur gear pair (`centerDistance = 0.1950`, opposite spin at `-1.5×` ratio). |
| IE-08 | 04 | `electronics-communication` | 8s | Emerald PCB `CanvasTexture` with copper bus traces & silkscreen, QFP MCU, regulator, power LED, capacitors, resistors, crystal oscillator, TX/RX headers, oscilloscope display (`CONCEPTUAL SIGNAL PATH`), discrete trace pulse beads (`3.4–4.6s`, `5.2–5.8s`), restrained RF wavefront arcs TX → RX (`5.6–6.8s`). |
| IE-09 | 05 | `civil-engineering` | 9s | Staged girder bridge construction (`Foundations & Abutments → Piers & Bearings → Steel I-Beams & Bracing → Deck, Asphalt & Barriers`), illustrative load path directional arrows + physical `ILLUSTRATIVE LOAD PATH` plinth plaque (`5.4–6.8s`), multi-storey building structural frame rising floor-by-floor (`6.8–7.8s`). |
| IE-10 | 06 | `biotechnology-healthcare` | 8s | Optical microscope (weighted base, C-arm, eyepiece, condenser, rotating 3-lens turret `2.5–3.5s`, stage focus clear of lens tips), `BIOLOGICAL RESEARCH MODEL` display clarifying optical vs molecular scale, parametric dual-strand `TubeGeometry` DNA double helix rotating smoothly (`4.5–7.2s`), test tube rack, Petri dish. |
| IE-11 | 07 | `energy-sustainability` | 9s | Wind turbine with 3 pitched blades accelerating/decelerating cleanly around local Z, single-axis tracking `CanvasTexture` photovoltaic array pivoting smoothly (`2.6–3.8s`), conceptual conduit pulse bead routing Wind/Solar → Storage → EV Charger, descriptive storage panel (`RECEIVED · ACTIVE · EV LINK` — zero fake percentages), EV bollard + cable + simplified EV model. |

---

## 4. Verification Evidence

### Deterministic Mathematical Audit (`verify_phase02.mjs`)
- `TOTAL_DEMO_DURATION_SEC=61`
- `ROBOT_CLAMPED_POSES=0` (across 101 samples `0.0–10.0s`)
- `ROBOT_MAX_FK_ERR=0.000000`
- `ROBOT_JAW_GAP_ERR=0.000000` (exact flush clamping: zero jaw/payload penetration)
- `ROBOT_ATTACH_STATES=at-pickup->attached-to-gripper->at-placement`
- `ROBOT_SEEK_DETERMINISTIC=true`
- `MECH_MAX_ROD_ERR=5.551e-17` (machine-epsilon slider-crank lock across 36 angles × 4 cylinders)
- `MECH_GEAR_CENTER_DIST=0.1950 (ratio=1.5)`
- `DEMO_CAMERA_ISSUES=NONE` (all 7 choreographed trajectories clear of every other stall & entrance gate pillars)

### Build, Lint, Typecheck & Token Checks (all exit `0`)
- `npm run lint`: PASS (0 errors, 0 warnings)
- `npm run typecheck`: PASS (0 errors)
- `npm run verify:tokens`: PASS (all required WCAG contrast assertions passed)
- `npm run build`: PASS (`2.54s`, `3104 modules`)
  - Main bundle: `assets/index-yMHkRhYJ.js` (`612.54 kB` / `193.89 kB` gzip) — **`THREE_IN_INDEX=False`**
  - Lazy 3D exhibition bundle: `assets/ExhibitionCanvas-DLeZd5Cc.js` (`67.81 kB` / `16.72 kB` gzip)
  - Live preview server: `http://localhost:4173/` → `HTTP 200`, serving `assets/index-yMHkRhYJ.js`

---

## 5. Modified / Added Files

- Added:
  - `src/components/exhibition/interactive/animation/demoMath.ts`
  - `src/components/exhibition/interactive/animation/demoCameraPaths.ts`
  - `src/components/exhibition/interactive/animation/demoMetadata.ts`
  - `src/components/exhibition/interactive/stalls/computing/computingTextures.ts`
  - `src/components/exhibition/interactive/stalls/robotics/roboticsKinematics.ts`
  - `src/components/exhibition/interactive/stalls/mechanical/mechanicalKinematics.ts`
  - `src/components/exhibition/interactive/stalls/electronics/electronicsTextures.ts`
- Updated:
  - `src/components/exhibition/interactive/types/exhibition.types.ts`
  - `src/components/exhibition/interactive/config/exhibitionThemes.ts`
  - `src/components/exhibition/interactive/controller/exhibitionController.ts`
  - `src/components/exhibition/interactive/camera/ExhibitionCameraRig.tsx`
  - `src/components/exhibition/interactive/scene/ExhibitionScene.tsx`
  - `src/components/exhibition/interactive/scene/ExhibitionCanvas.tsx`
  - `src/components/exhibition/interactive/InteractiveExhibition.tsx`
  - All 7 stall bay components under `src/components/exhibition/interactive/stalls/`

---

## 6. Known Limitations / Deferred to Phase 03

- **Visual screenshots & video recordings:** Not captured in this session because the built-in browser subagent is temporarily quota-limited (`RESOURCE_EXHAUSTED`, HTTP 429). Please visually inspect all 7 stalls and scrub/play each demonstration at `http://localhost:4173/#exhibition` (hard-refresh `Ctrl+Shift+R`).
- **Reserved for Phase 03 (`P12–P17`):** Drei `CameraControls` manual drag/orbit/pinch-to-zoom exploration, explicit Zoom In/Zoom Out buttons, spline stall-to-stall transitions, and visitor-triggered **Start Guided Tour** (`~70–90s` sequential walkthrough).
- **Uncommitted local changes:** Phase 02 sits uncommitted locally alongside Phase 01, the Hero/Showcase Scale updates, and the V3 preloader refinements.
