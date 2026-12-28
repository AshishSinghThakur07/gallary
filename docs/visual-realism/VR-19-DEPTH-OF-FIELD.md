# VR-19 — Depth of Field & Dynamic Focus Choreography

**Project:** RRGI EXHIBITION 2026

## 14 Named Focus Targets (`FOCUS_TARGET_SPECS` in `realism/vr_batch2_presets.py`)
Every requested identifier maps cleanly onto an existing `SCENE_ANCHORS` coordinate (`config/shot_config.py`) — zero duplicate Empty control clutter:

| Focus Target | Existing `SCENE_ANCHORS` ID | Shot | Provisional Aperture | Purpose |
|---|---|---|---:|---|
| `FOCUS_PROCESSOR` | `PCB_CENTER` | `S01` | `f/4.0–6.3` | Opening electronics macro subject |
| `FOCUS_SIGNAL_PATH` | `PCB_CENTER` | `S01` | `f/4.5–8.0` | Orange signal trace transition |
| `FOCUS_ROBOT_GRIPPER` | `ROBOT_BASE` | `S02` | `f/5.6–8.0` | Gripper contact & object grip |
| `FOCUS_ENGINE_BLOCK` | `ENGINE_ASSEMBLY_CENTER` | `S02` | `f/5.6–11.0` | Exploded assembly depth |
| `FOCUS_CRANKSHAFT` | `ENGINE_ASSEMBLY_CENTER` | `S02` | `f/5.6–8.0` | Journals & bearings |
| `FOCUS_PISTON` | `ENGINE_ASSEMBLY_CENTER` | `S02` | `f/5.6–8.0` | Piston & rod motion |
| `FOCUS_ENGINE_LIFT` | `ENGINE_INSTALL_TARGET` | `S02` | `f/5.6–9.0` | Transfer into engine bay |
| `FOCUS_BATTERY` | `BATTERY_CHARGING_STATION` | `S04` | `f/5.6–8.0` | Charging station & battery pack |
| `FOCUS_VEHICLE_HEADLIGHT` | `VEHICLE_CHASSIS_CENTER` | `S06` | `f/4.0–8.0` | Vehicle activation reveal |
| `FOCUS_BRIDGE` | `BRIDGE_MIDPOINT` | `S07` | `f/8.0–16.0` | Wide architectural bridge span |
| `FOCUS_STUDENT` | `VEHICLE_STOP_POINT` | `S08` | `f/4.5–8.0` | Institutional arrival & walk |
| `FOCUS_LAB_INSTRUMENT` | `LAB_WORKBENCH` | `S09` | `f/4.0–6.3` | Lab bench & pipette |
| `FOCUS_DROPLET` | `BEAKER_CENTER` | `S09` | `f/4.0–5.6` | Macro droplet release |
| `FOCUS_BEAKER_SURFACE` | `BRANDING_TRANSITION_TARGET` | `S10` | `f/4.0–6.3` | Impact ripple → branding handoff |

## Dynamic Focus Pulling Rules
- Use `AUTO_CLAMPED` Bezier keyframes via `realism/camera_optics.py` (`configure_selective_dof`) — smooth acceleration/deceleration, zero sudden focus snaps or hunting.
- Wide shots (`S03`, `S05`, `S06`, `S07`, `S08`) keep DOF disabled or broad (`f/8–16`) so mechanical/architectural relationships remain crystal clear.
- **Homepage Application:** Real-time DOF **disabled** across all homepage 3D and DOM/SVG sections — zero blur on headings, navigation, interactive controls, or branding.

## Verification
- `quality_validation.py` asserts count == `14` and every `anchor_id` resolves in `SCENE_ANCHORS`.
- Visual focus-pull inspection: `BLOCKED` (Blender unavailable).
