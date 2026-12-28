# EI-06 — Electronics: Circuit Board & Electrical Activation

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-06` — Scene 01 (`S01_ELECTRONICS`, Frames `1–39` @ `30 FPS`)  
**Date:** `2026-12-28`  
**Anchor:** `PCB_CENTER` (`-8.0, -3.5, 0.85 m`, Collection `01_ELECTRONICS`)  
**Website Modifications:** None (`EI-02` untouched; no production build run)  
**Rendered Keyframe Stills:** **None** (Blender not installed locally)

---

## 1. Implementation Modules Created
- `config/electronics_config.py` — pure-Python PCB layout, routing polylines, LED timings, handoff offsets, and EI-05 model contract (`ELEC_Root`).
- `modules/electronics/pcb.py` — bevelled `0.28 × 0.20 × 0.004 m` `MAT_CircuitBoard` substrate with 4 shared-mesh aluminum standoffs & copper mounting rings.
- `modules/electronics/processor.py` — original logo-free semiconductor package, `MAT_BrushedAluminum` heat spreader, corner Signature Orange alignment pin, socket, hinged retention clamp (pivot locked to `-X` socket edge), and automated placement nozzle.
- `modules/electronics/electronic_components.py` — 13 organized components (3 ICs, 3 electrolytic filter caps, 5 SMD banks, power & robot headers) sharing 4 lightweight reusable mesh data-blocks.
- `modules/electronics/circuit_traces.py` — 5 clean 45°/90° bevelled copper trace curves (`TRC_Primary_Signal`, 3 branches, power rail).
- `modules/electronics/electrical_signals.py` — Signature Orange progressive `bevel_factor_end` signal overlays + 4 independent smooth-ramp status LEDs (zero flashing, zero fantasy lightning).
- `modules/electronics/controller.py` — `ELEC_Output_Connector`, braided rubber `ELEC_Cable_Harness`, progressive `SIG_Cable_Pulse`, `ELEC_Robot_Controller` navy box, and `ELEC_Controller_StatusBar`.
- `animation/electronics_animation.py` — overlapping frame `1–39` native `AUTO_CLAMPED` Bezier keyframes.
- `scripts/build_electronics_preview.py` — pure-Python layout validator + Blender scene builder + 6-frame `DRAFT` preview renderer `(1, 9, 16, 24, 33, 39)`.

*(Illustrative engineering visualization only — not a verified functional circuit schematic.)*

---

## 2. Frame Choreography (`Frames 1–39` @ `30 FPS`)
- `1–9`: Processor descends toward socket; camera opens in macro `72→58mm` (`S01`).
- `7–16`: Processor seats flush (`PROCESSOR_SEATED_Z` verified above socket base); hinged clamp rotates `-1.15 → 0.0 rad` (`12–16`); nozzle retracts and hides after frame `20`.
- `14–24`: Primary CPU & power LEDs ramp smoothly (`0 → 2.8`, zero strobe).
- `18–33`: Signature Orange signal travels processor → main trace + 3 branches → `HDR_Robot_Out`.
- `30–39`: Pulse traverses cable harness into `ELEC_Robot_Controller`; status bar ramps `0 → 3.2` establishing the motivated **`EI-07` robotic arm activation handoff**.

---

## 3. Model Integration Contract (`ELECTRONICS_CONTRACT`)
- `root_object_name`: `ELEC_Root`
- `primary_anchor_id`: `PCB_CENTER`
- `focus_target_name`: `ELEC_Processor_IHS`
- `bounding_dimensions_xyz_m`: `(0.48, 0.36, 0.12)`
- `mechanical_animation_range`: `(1, 39)`
- `visibility_interval`: `(1, 96)`
- `attachment_points`: `ELEC_Output_Connector` → `ELEC_Robot_Controller` → `ROBOT_BASE`

---

## 4. Verification Status & Limitations
- **Verified (standalone Python 3.11):** `py_compile` across all `.py` files and `build_electronics_preview.py --dry-run` (all PCB footprints, mounting holes, socket seating clearance, trace vertices, LED/signal frame bounds inside `1..39`).
- **NOT EXECUTED (Blender not installed):** Live Blender geometry build (`ei06-electronics.blend`), visual macro framing check, contact alignment inspection, and the 6 `DRAFT` stills `(1, 9, 16, 24, 33, 39)`.
- **EI-07 readiness:** **Ready** to build the articulated industrial robotic arm anchored at `ROBOT_BASE` (`-2.6, -0.8, 0.0 m`) receiving power from `ELEC_Robot_Controller`.
