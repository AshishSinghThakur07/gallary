# EI-30 — Media Validation Report

**Project:** RRGI EXHIBITION 2026  
**Checked Directory:** `C:\Users\ASUS\OneDrive\Desktop\GALLARY\public\media\engineering-journey`  
**Toolchain Installed & Verified:**
- **Blender:** `5.3.1` (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, engine `BLENDER_EEVEE`)
- **FFmpeg / FFprobe:** `9.1-full_build` (`Gyan.FFmpeg` WinGet package)

## 1. Final Production Deliverables (`public/media/engineering-journey/`)

| Expected File | Exists | Size | FFprobe Status | Release Status |
|---|---|---:|---|---|
| `intro-desktop.mp4` | `false` | — | Not run (missing) | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `intro-mobile.mp4` | `false` | — | Not run (missing) | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `film-desktop.mp4` | `false` | — | Not run (missing) | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `film-mobile.mp4` | `false` | — | Not run (missing) | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `intro-desktop.webp` | `false` | — | N/A | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `intro-mobile.webp` | `false` | — | N/A | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `film-desktop.webp` | `false` | — | N/A | `MISSING_NOT_RENDERED` (**BLOCKER**) |
| `film-mobile.webp` | `false` | — | N/A | `MISSING_NOT_RENDERED` (**BLOCKER**) |

`engineeringIntro.ts` remains safely gated (`enabled: false`, `hasAvailableMedia: false`). **Zero fake or empty placeholder files were created.**

## 2. Real Low-Resolution DRAFT Preview Verification Completed (`640×360`, `BLENDER_EEVEE`)

### `.blend` Scenes Built (`cinematics/engineering-journey/blender/working/`, gitignored)
- `engineering-journey-base.blend` (`116,537` bytes)
- `ei04-material-validation.blend` (`164,555` bytes)
- `ei06-electronics.blend` (`157,618` bytes)
- `ei07-robotics.blend` (`149,771` bytes)
- `ei08-engine.blend` (`147,817` bytes)
- `engineering_journey.blend` (`547,235` bytes — unified `647`-object scene across `EI-03`–`EI-26` + `AR-05`)

### Keyframe PNGs & FFmpeg 9.1 Test Reel (`exports/previews/draft/`, gitignored)
- `10 / 10` unified `S01`–`S10` PNGs (`s01_pcb_activation_f0008.png` .. `s10_brand_ripple_reveal_f0505.png`, `260–350 KB` each)
- Milestone previews: `ei04_materials_draft.png`, `6` frames in `ei06-electronics/`, `7` poses in `ei07-robotics/`, `3` states in `ei08-engine/`
- `draft_keyshots_preview.mp4` (`223,327` bytes; FFprobe verified: `h264 | 640x360 | yuv420p | 10.40s`)
- `draft_keyshots_poster.webp` (`6,334` bytes)

### Blender 5.3.1 & Visual QA Defects Found and Fixed
1. **Blender 5.3.1 layered Actions:** Added [anim_compat.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/utils/anim_compat.py) using `bpy_extras.anim_utils.action_get_channelbag_for_slot` across all `11` `.fcurves` callers.
2. **Invalid enum / engine names:** Replaced `empty_display_type="CROSS"` with `"PLAIN_AXES"` in [camera_rig.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/camera_rig.py); reused `resolve_eevee_engine()` in [render_profiles.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/realism/render_profiles.py); checked `hasattr(bpy.types, "ShaderNodeMix")` in [material_library.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/realism/material_library.py); added auto-discovery via [tool_paths.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/utils/tool_paths.py).
3. **Preview CLI arg parsing & framing:** Guarded `argv[1:]` in `build_electronics_preview.py`, `build_robotics_preview.py`, and `build_engine_preview.py` when run inside Blender without `--`; added targeted preview cameras for `ei04`, `ei07`, and `ei08` (`+X` cutaway side).
4. **Parenting & visibility bugs caught visually:** Fixed double-applied offsets on `ROBOT_RailGuide_01/02` ([robot_base.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/robotics/robot_base.py)) and `FLYWHEEL_Hub` ([flywheel.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/mechanical/flywheel.py)); hid inactive child meshes of `TOOL_B`/`TOOL_C` ([robot_tools.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/robotics/robot_tools.py)); built steering pivots before animating wheel assembly in [build_full_journey_scene.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/build_full_journey_scene.py) to eliminate the floating sideways front wheel.
5. **Ground plane & lab lighting bugs caught visually:** Scoped `ENV_Ground_Reference` to Zones A–D (`y=-30..10, z=-0.045`) in [core_scene.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/environment/core_scene.py) so the river channel and concrete banks appear under the bridge without Z-fighting; lowered `LGT_Lab_OverheadSoftbox` below `FloorSlab_1` and added a front fill in [laboratory_lighting.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/laboratory/laboratory_lighting.py).

## 3. Honest Visual Gaps Remaining Before Full `EI-28` Production Render
- **Vehicle shell artistry (`s03`, `s05`, `s06`):** Currently boxy slab geometry; needs sculpted bodywork before hero release.
- **Engine fill lighting (`ei08`, `s02`):** Cutaway cylinder liners are visible, but dark steel block/crankshaft need dedicated local rim/fill lighting; `s02` camera still passes behind the robot arm later in the shot.
- **Campus & laboratory interior (`s08`, `s09`):** `s08` (`f380`) is mid-construction (`375..425`); `s09` (`f448`) is now lit, but a white vertical block/beaker-scale mismatch and unassigned white `BRAND_RippleRing_Orange` torus material appear in the close-up.
- **Solar swatch (`ei04`):** Flat silicon swatch still reads dark navy; needs stronger sky/key specular reflection.
- **Final `EI-28` render & `EI-26` text composite:** Full `750`-frame film and `240`-frame preloader exports (`1920×1080` + `1080×1920`) have not been run yet.
