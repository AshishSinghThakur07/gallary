# EI-05 — Continuous Cinematic Camera Rig & Scene Coordinates

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-05` — Continuous Cinematic Camera Rig, Anchors, Shot Structure & Clearance  
**Date:** `2026-12-28`  
**Website Modifications:** None  
**Rendered Keyframe Stills:** **None** (Blender is not installed locally; see Section 8)

---

## 1. Non-Cyclic Camera Rig Architecture (`modules/camera_rig.py`)

```text
CAMERA_ROOT                        (14_CONTROLS, hide_render=True)
  └─ CAMERA_PATH_CONTROL           (14_CONTROLS)
       └─ CAMERA_POSITION          (14_CONTROLS, keyframed location)
            └─ CAMERA_ORIENTATION  (14_CONTROLS, TRACK_TO -> CAMERA_LOOK_TARGET)
                 └─ CAM_Desktop_Main / CAM_Mobile_Main  (12_CAMERA, keyframed lens)

CAMERA_LOOK_TARGET                 (14_CONTROLS root — NEVER parented under CAMERA_ROOT)
CAMERA_FOCUS_TARGET                (14_CONTROLS root — bound to DOF focus_object)
```

- **Acyclicity guaranteed:** Look-at and focus targets remain world-root empties under `14_CONTROLS`, so `TRACK_TO` constraints cannot form dependency cycles.
- **Interpolation policy:** Native Blender keyframes (`BEZIER` with **`AUTO_CLAMPED`** handles) eliminate overshoot, horizon tilt, and whip-pans; zero per-frame Python callbacks.
- **Depth of field:** Selectively enabled in final shots (`S01`, `S02`, `S04`, `S09`, `S10`); disabled in `DRAFT` previsualization.

---

## 2. Authoritative Scene Anchor Coordinates (`config/shot_config.py`)

18 metric world-space anchors (`Z`-up, ground `Z = 0`, vehicle forward `+Y`), created in Blender as non-rendered `ANCHOR_*` empties under `14_CONTROLS`:

| Anchor ID | `(X, Y, Z)` m | Anchor ID | `(X, Y, Z)` m |
|---|---|---|---|
| `PCB_CENTER` | `(-8.0, -3.5, 0.85)` | `BRIDGE_ENTRY` | `(0.0, 20.0, 0.40)` |
| `ROBOT_BASE` | `(-2.6, -0.8, 0.00)` | `BRIDGE_MIDPOINT` | `(0.0, 31.0, 0.60)` |
| `ENGINE_ASSEMBLY_CENTER` | `(-4.2, -1.6, 1.05)` | `BRIDGE_EXIT` | `(0.0, 42.0, 0.40)` |
| `VEHICLE_CHASSIS_CENTER` | `(0.0, 0.0, 0.65)` | `INSTITUTION_APPROACH` | `(0.0, 47.0, 0.65)` |
| `ENGINE_INSTALL_TARGET` | `(0.0, 1.15, 0.62)` | `VEHICLE_STOP_POINT` | `(0.0, 50.8, 0.65)` |
| `SOLAR_ARRAY_CENTER` | `(4.6, 0.6, 1.85)` | `LAB_ENTRANCE` | `(0.0, 54.0, 1.10)` |
| `BATTERY_CHARGING_STATION` | `(3.2, 0.6, 0.72)` | `LAB_WORKBENCH` | `(0.0, 57.6, 1.02)` |
| `BATTERY_INSTALL_TARGET` | `(0.0, -0.55, 0.42)` | `BEAKER_CENTER` | `(0.0, 57.6, 1.14)` |
| `VEHICLE_EXIT` | `(0.0, 5.2, 0.65)` | `BRANDING_TRANSITION_TARGET` | `(0.0, 57.6, 1.18)` |

*(Vehicle travel anchors progress strictly monotonically along `+Y`: `0.0 → 5.2 → 20.0 → 31.0 → 42.0 → 47.0 → 50.8 m`.)*

---

## 3. Shot Structure, Lens Strategy & Motivated Transitions

| Shot | Frames | Lens (Desktop → Mobile) | DOF | Entry | Motivated Exit Transition |
|---|---:|---|---|---|---|
| `S01` | `1–39` | `72→58mm` / `65→52mm` | On (`f/4.0`) | Open | Electrical trace → Robotic control cable |
| `S02` | `40–96` | `55→50mm` / `48→44mm` | On (`f/5.6`) | Match cut | Robotic gripper holding engine → Vehicle chassis |
| `S03` | `97–144` | `40→42mm` / `36→38mm` | Off | Continuous | Battery compartment connector → Solar charging cable |
| `S04` | `145–195` | `36→44mm` / `32→38mm` | On (`f/6.3`) | Continuous | Charged battery indicator → Approaching robotic gripper |
| `S05` | `196–240` | `40→42mm` / `34→36mm` | Off | Continuous | Electrical pulse from battery → Vehicle dashboard |
| `S06` | `241–285` | `44→34mm` / `38→30mm` | Off | Match cut | Moving vehicle wheel → Roadway ahead |
| `S07` | `286–345` | `28→30mm` / `24→26mm` | Off | Continuous | Bridge exit deck → Institutional approach road |
| `S08` | `346–396` | `30→38mm` / `26→32mm` | Off | Continuous | Car door opens → Student walks toward doorway |
| `S09` | `397–465` | `50→68mm` / `44→60mm` | On (`f/4.0`) | Match cut | Droplet hits beaker → Circular liquid ripple expands |
| `S10` | `466–540` | `75mm` / `65mm` | On (`f/5.6`) | Continuous | Expanding ripple → Warm Ivory branding reveal (`EI-26`) |

---

## 4. Independent Desktop (`16:9`) & Mobile (`9:16`) Framing

Every shot carries **distinct mobile start/end coordinates and focal lengths** — wider lenses (`24–65mm` vs `28–75mm`) and increased stand-off distance keep robotic grips, vehicle proportions, bridge span, and laboratory droplets centered cleanly inside portrait framing without blind center-cropping.

---

## 5. Proxy Previsualization & Key Inspection Frames

`scripts/render_camera_preview.py` builds 11 lightweight proxy cubes (`PROXY_PCB`, `PROXY_ROBOT`, `PROXY_ENGINE`, `PROXY_VEHICLE`, `PROXY_SOLAR`, `PROXY_BATTERY`, `PROXY_BRIDGE`, `PROXY_BUILDING`, `PROXY_STUDENT`, `PROXY_LAB_BENCH`, `PROXY_BEAKER`) in an isolated `.blend` (`blender/working/ei05-camera-previs.blend`) and renders **DRAFT** stills strictly at the **11 inspection frames**: `1, 39, 96, 144, 195, 240, 285, 345, 396, 465, 540`.

```powershell
# Once Blender is installed:
blender --background --python cinematics/engineering-journey/scripts/render_camera_preview.py -- --variant desktop --render-keyframes
blender --background --python cinematics/engineering-journey/scripts/render_camera_preview.py -- --variant mobile --render-keyframes
```

---

## 6. Future Model Integration Contract (`EI-06`–`EI-26`)

Every future modeling module must expose:
1. `root_object_name`
2. `primary_anchor_id` (referencing `SCENE_ANCHORS`)
3. `focus_target_name`
4. `bounding_dimensions_xyz_m`
5. `mechanical_animation_range`
6. `visibility_interval`
7. `attachment_points`

Future modules replace proxy volumes while keeping approved camera anchors intact; camera refinement is reserved for real-geometry framing checks and `EI-27`.

---

## 7. Camera Clearance & Verification Results

- **Static / Math Verification (`validate_camera.py --dry-run`):** Verified in standalone `Python 3.11` (all 18 anchors, 10 shot frame ranges matching `animation_config.py`, focal bounds `24–100mm`, non-duplicate desktop/mobile poses, `+Y` vehicle progression, floor/clearance bounds, coarse proxy clipping check across `S01–S08`, and all 11 inspection frames).
- **Interior doorway/lab clearance (`S09–S10`):** Intentionally excluded from outer `PROXY_BUILDING` AABB clipping because the camera enters the interior room; detailed wall clearance must be checked visually once real architecture (`EI-21`) and lab interior (`EI-24`) are modeled.

---

## 8. Limitations & EI-06 Readiness

- **Unrendered previews:** Blender (`bpy`) is still not installed on this machine, so no live `ei05-camera-previs.blend` file or `DRAFT` keyframe PNGs were rendered yet. All camera math, coordinates, shot boundaries, transitions, and clearance bounds are verified statically only.
- **EI-06 readiness:** **Ready** to author the procedural electronic circuit board & electrical signal animation anchored to `PCB_CENTER` (`ZONE_A`, frames `1–39`).
