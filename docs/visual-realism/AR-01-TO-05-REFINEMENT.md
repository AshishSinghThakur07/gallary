# Advanced Refinement Phase — `AR-01` to `AR-05`

**Project:** RRGI EXHIBITION 2026  
**Scope:** Blender cinematic pipeline (`cinematics/engineering-journey/`) + verified alignment with real-time homepage 3D (`HP-01`, `HP-03`, `EI-02` preserved untouched; zero full production build executed).

## Summary of Implemented Standards & Code
- **`AR-01` (Micro-Surface Detailing):** `AR01_SURFACE_DETAILS` in [ar_refinements_config.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/config/ar_refinements_config.py) covering metals (lubrication sheen, threaded relief, crevice-only oxidation), vehicle exterior/interior (metallic flake scale `180`, clearcoat `0.88`, `3.5 mm` panel gaps, headlight reflector), electronics (solder meniscus, pins, mounting screws), architecture (pores, formwork, expansion seams), and clean borosilicate glassware (`3.5 mm`, meniscus, graduation ticks). Zero duplicate material libraries; all real-time `HP-03` modules already share the `7` cached `128×128` `NoColorSpace` texture pairs.
- **`AR-02` (Advanced Mechanical Physics):** Added [valvetrain_sync.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/animation/valvetrain_sync.py) computing exact `0.5×` camshaft-to-crankshaft speed, inline-4 **`1-3-4-2`** firing offsets across `720°`, and smooth sinusoidal-squared valve lift capped strictly at **`6.8 mm`** (`+1.2 mm` non-interference margin below the `EI-08` `8.0 mm` TDC deck clearance).
- **`AR-03` (Cinematic Lighting & GI):** `AR03_LIGHTING_PROFILES` & `AR03_COLOR_PIPELINE` enforcing consistent sun direction (`34°` azimuth / `48°` elevation) across solar/bridge/campus, restrained `65 W` orange practical cap, neutral lab balance `(0.96, 0.98, 1.0)`, `AgX` (`Filmic` fallback), zero crushed blacks or neon oversaturation.
- **`AR-04` (Lens-Matched Camera Shot List):** `AR04_CAMERA_SHOT_LIST` covering contiguous frames **`1..750`** (`M01`–`M13`), independent desktop/mobile focal lengths (`90 mm` PCB macro, `42 mm` robot, `78 mm` engine, `44 mm` vehicle, `28–30 mm` bridge, `36 mm` campus, `95 mm` droplet macro, `75 mm` locked branding settle), valid `FOCUS_*` targets, motivated match cuts, and `180°` shutter ceiling (`<= 0.50`, `0.0` on typography).

| Code | Frames | Desktop / Mobile Focal (`mm`) | Movement | Focus Target | Shutter |
|---|---:|---:|---|---|---:|
| `M01` | `1–60` | `90 / 75` | `precision_macro_slider` | `FOCUS_PROCESSOR` | `0.28` |
| `M02` | `61–120` | `42 / 36` | `restrained_tracking_dolly` | `FOCUS_ROBOT_GRIPPER` | `0.30` |
| `M03` | `121–195` | `78 / 62` | `controlled_orbital_arc` | `FOCUS_CRANKSHAFT` | `0.22` |
| `M04` | `196–255` | `45 / 38` | `crane_lowering_follow` | `FOCUS_ENGINE_LIFT` | `0.28` |
| `M05` | `256–315` | `38 / 32` | `slow_dolly_reveal` | `FOCUS_BATTERY` | `0.30` |
| `M06` | `316–375` | `42 / 35` | `lateral_transfer_track` | `FOCUS_BATTERY` | `0.26` |
| `M07` | `376–435` | `44 / 36` | `three_quarter_product_orbit` | `FOCUS_VEHICLE_HEADLIGHT` | `0.32` |
| `M08` | `436–495` | `28 / 24` | `elevated_crane_reveal` | `FOCUS_BRIDGE` | `0.28` |
| `M09` | `496–555` | `30 / 26` | `parallel_vehicle_track` | `FOCUS_BRIDGE` | `0.38` |
| `M10` | `556–615` | `36 / 30` | `deceleration_approach_dolly` | `FOCUS_STUDENT` | `0.24` |
| `M11` | `616–660` | `42 / 34` | `steady_human_height_follow` | `FOCUS_STUDENT` | `0.24` |
| `M12` | `661–705` | `95 / 80` | `macro_top_down_glide` | `FOCUS_DROPLET` | `0.26` |
| `M13` | `706–750` | `75 / 65` | `locked_editorial_settle` | `FOCUS_BEAKER_SURFACE` | `0.00` |

- **`AR-05` (Environmental Realism & Bay Dressing):** Added [industrial_bay_dressing.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/environment/industrial_bay_dressing.py) (rear structural gantry beams + subtle orange robotic-bay floor safety lines keeping the front camera corridor clear) and `AR05_ENVIRONMENT_DRESSING` (layered clouds, gentle `0.22 Hz` vegetation wind, `24` max road dust particles, web instancing/offscreen-suspension rules, `EI-02` preserved).

## Verification & Honest Blockers
- **Verified offline:** `scripts/validate_ar_batch01.py` + `py_compile` across all Python files (see final turn output).
- **Blocked (no Blender / FFmpeg installed locally):** Close-up material comparisons, motion verification preview, lighting comparison frames, camera-only preview, and bay environment renders remain **`BLOCKED`**.
- **Not run (by rule):** Full website production build (`npm run build`).
