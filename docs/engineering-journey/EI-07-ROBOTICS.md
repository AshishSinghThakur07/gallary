# EI-07 — Industrial Robotic Arm & Mechanical Rigging

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-07` — Articulated Industrial Robot, End-Effectors & Transfer Rig (`02_ROBOTICS`)  
**Date:** `2026-12-28`  
**Website Modifications:** None (`EI-02` untouched; no production build run)  
**Rendered Pose Stills:** **None** (Blender not installed locally)

---

## 1. Mechanical Hierarchy (`modules/robotics/robot_rig.py`)

```text
ROBOT_ROOT
  ├─ ROBOT_RAIL (linear track X = -2.8..+2.0 m at Y = -0.8 m)
  └─ ROBOT_BASE (Deep Navy sliding carriage)
       └─ BASE_ROTATION (Signature Orange turret + ROBOT_Status_LED)
            └─ SHOULDER_PIVOT (JNT_Shoulder dark steel drum)
                 ├─ UPPER_ARM (1.85 m, origin locked to shoulder pivot)
                 └─ ELBOW_PIVOT (JNT_Elbow dark steel drum)
                      ├─ FOREARM (1.65 m, origin locked to elbow pivot)
                      └─ WRIST_ROTATION
                           └─ WRIST_PIVOT (JNT_Wrist)
                                └─ TOOL_FLANGE (0.34 m offset)
                                     ├─ GRIPPER_ROOT -> LEFT_FINGER / RIGHT_FINGER (TOOL_A)
                                     ├─ TOOL_B_ENGINE_FIXTURE (dual-cradle heavy yoke)
                                     └─ TOOL_C_BATTERY_FIXTURE (4-corner clamp frame)
```

*(Why a linear floor rail? Static reach distance from `X = -2.6` to `BATTERY_CHARGING_STATION` `(3.2, 0.6)` is `5.97 m`, exceeding a single `3.84 m` industrial arm envelope. Sliding the base carriage along `ROBOT_RAIL` keeps **one consistent robot** physically grounded with zero arm stretching across both engine and battery stations.)*

---

## 2. Joint Limits, Pose Library & End-Effectors (`config/robotics_config.py`)
- **All 15 named poses implemented:** `REST`, `ACTIVATION`, `READY`, `ENGINE_COMPONENT_APPROACH`, `ENGINE_COMPONENT_GRIP`, `ENGINE_LIFT`, `ENGINE_TRANSFER`, `ENGINE_INSTALL`, `BATTERY_APPROACH`, `BATTERY_GRIP`, `BATTERY_LIFT`, `BATTERY_TRANSFER`, `BATTERY_INSTALL`, `RETRACT`, `FINAL_REST`.
- **Modular end-effectors (`robot_tools.py`):**
  - `TOOL_A_PRECISION`: Parallel-jaw gripper with rubber contact pads.
  - `TOOL_B_ENGINE_FIXTURE`: Wide dual-cradle yoke for the inline-4 engine assembly.
  - `TOOL_C_BATTERY_FIXTURE`: Wide 4-corner clamp frame sized to the `0.92 × 0.68 m` traction battery.
- **Object attachment (`animation/object_transfer.py`):** Deterministic `CHILD_OF` constraint with `CONSTANT`-interpolated influence switches (`0 → 1` on grip, `1 → 0` on release) and baked world-space landing keyframes (zero teleportation on isolated frame renders).
- **Dress-pack cables (`robot_cables.py`):** Low-cost NURBS conduit curves parented to `UPPER_ARM` and `FOREARM` (zero heavy physics sims).
- **Motion characteristics (`animation/robot_motion.py`):** Status LED ramps `32→39` matching `ELEC_Robot_Controller`; unloaded vs heavy-load poses separated with `AUTO_CLAMPED` Bezier smoothing.

---

## 3. Verification Results & Limitations
- **Verified offline (`Python 3.11`):** `py_compile` across all `.py` files and `build_robotics_preview.py --dry-run` (all 15 poses inside joint limits, tool IDs valid, FK tool-tip floor clearance `>= 0.08 m`, rail reach comfortably covers all 4 EI-05 targets).
- **NOT EXECUTED (Blender not installed):** Live Blender rig build (`ei07-robotics.blend`), visual joint/cable inspection, and the 7 `DRAFT` pose stills (`REST`, `ACTIVATION`, `READY`, `ENGINE_COMPONENT_GRIP`, `ENGINE_LIFT`, `BATTERY_LIFT`, `RETRACT`).
- **Note:** Visual animation rig only — not a physical robot controller or industrial collision certificate.
- **EI-08 readiness:** **Ready** to build the procedural inline-4 engine block and exploded component modeling anchored to `ENGINE_ASSEMBLY_CENTER` (`-4.2, -1.6, 1.05 m`).
