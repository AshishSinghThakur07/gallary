# EI-03 — Engineering Cinematic Production Architecture

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-03` — Engineering Cinematic Production Architecture  
**Date:** `2026-12-28`  
**Production Website Build Executed:** None (per EI-03 Section 17)

---

## 1. Blender & Tooling Environment Audit

Verified directly on this Windows workstation (carried forward from `EI-01`):

| Tool / Runtime | Status | Details |
|---|---|---|
| Blender | **NOT INSTALLED** | Absent from `PATH` and all standard Windows install paths |
| Blender Python (`bpy`) | **UNAVAILABLE** | Cannot run Blender runtime checks until Blender 3.6 LTS or 4.x is installed |
| Eevee / Eevee Next | **UNAVAILABLE** | Scripts auto-select `BLENDER_EEVEE_NEXT` (Blender 4.2+) or `BLENDER_EEVEE` (3.6–4.1) |
| FFmpeg / FFprobe | **NOT INSTALLED** | Encoding helper supports `--dry-run` command inspection |
| Standalone Python | **INSTALLED** | `Python 3.11` (`C:\Users\ASUS\AppData\Local\Programs\Python\Python311\python.exe`) |
| Node / npm | **INSTALLED** | `Node v24.22.3` / `npm 11.19.1` |
| WinGet | **INSTALLED** | Can install `BlenderFoundation.Blender` and `Gyan.FFmpeg` |

All configuration files are pure Python (zero `bpy` imports) so standalone Python validation executes cleanly offline.

---

## 2. Source Directory Architecture

Only meaningful source files were created (no empty placeholder modules for future scenes and no empty directories inside `public/`):

```text
cinematics/engineering-journey/
  README.md
  config/
    __init__.py
    scene_config.py         # Metric units, Z-up, 15 collections, scale anchors, seed
    animation_config.py     # 30 FPS, 1..540 full timeline + 8.0s editorial short cut
    material_config.py      # Shared RRGI PBR specs + sRGB->linear RGBA converter
    camera_config.py        # Desktop 16:9 & mobile 9:16 camera rig definitions
    render_config.py        # DRAFT / PREVIEW / FINAL_* profiles & FFmpeg targets
  modules/
    __init__.py
    environment.py          # Non-destructive scene init, units, collections, Z=0 ground
    materials.py            # Cached Principled BSDF builder (Blender 3.6 & 4.x safe)
    lighting.py             # Conservative 3-point softbox rig (no volumetrics)
    camera.py               # CAM_Desktop_Main / CAM_Mobile_Main + CTRL_Camera_Target
    timeline.py             # 30 FPS, frames 1..540, deterministic markers
  scripts/
    build_scene.py          # Central reproducible scene generation entry point
    render_preview.py       # Guarded low-res still / short-range preview renderer
    encode_video.py         # FFmpeg MP4/WebM + poster command generator (`--dry-run`)
    validate_scene.py       # Dual-mode validator (`--dry-run-config` + live `bpy`)
```

Generated artifacts (`blender/working/*.blend*`, `previews/`, `exports/`, `reports/*.json`, `__pycache__/`, `*.py[cod]`) are ignored via `.gitignore`. All Python source, configs, `README.md`, and docs remain version-controlled.

---

## 3. Scene-Generation Commands

```powershell
# Standalone config validation (works today without Blender)
python cinematics/engineering-journey/scripts/validate_scene.py --dry-run-config

# Dry-run FFmpeg encoding plan (works today without FFmpeg)
python cinematics/engineering-journey/scripts/encode_video.py --dry-run --include-webm

# After installing Blender 3.6 LTS or 4.x:
blender --background --python cinematics/engineering-journey/scripts/build_scene.py -- --profile DRAFT
blender --background cinematics/engineering-journey/blender/working/engineering-journey-base.blend `
  --python cinematics/engineering-journey/scripts/validate_scene.py
blender --background cinematics/engineering-journey/blender/working/engineering-journey-base.blend `
  --python cinematics/engineering-journey/scripts/render_preview.py -- --profile DRAFT --still 1
```

`build_scene.py` always creates/activates the dedicated scene `RRGI_Engineering_Journey` and writes to an explicit destination `.blend` path — it never clears unrelated open Blender scenes or overwrites user files.

---

## 4. World Units, Seed & Collection Architecture

- **Units:** `METRIC` (`scale_length = 1.0`), `Z`-up, ground plane `Z = 0.0`, vehicle forward axis `+Y`
- **Random Seed:** `20260401`
- **Cross-Discipline Scale Anchors:** PCB (`0.28×0.20×0.04m`), robotic arm (`1.20×1.00×2.10m`), inline-4 engine (`0.62×0.48×0.56m`), single hybrid car (`4.10×1.82×1.46m`), solar array (`3.60×2.40×2.20m`), battery pack (`0.92×0.68×0.24m`), bridge (`22.0×6.4×6.8m`), research building (`18.0×12.0×8.5m`), student (`1.72m` height), beaker (`0.14×0.14×0.20m`).
- **15 Canonical Collections:** `00_ENVIRONMENT`, `01_ELECTRONICS`, `02_ROBOTICS`, `03_MECHANICAL_ENGINE`, `04_VEHICLE`, `05_SOLAR_ENERGY`, `06_BATTERY`, `07_INFRASTRUCTURE`, `08_ARCHITECTURE`, `09_STUDENT`, `10_LABORATORY`, `11_BRANDING`, `12_CAMERA`, `13_LIGHTING`, `14_CONTROLS` (`hide_render = True`).

---

## 5. Frame Conventions & Provisional Timeline Markers

`30 FPS`, frames `1..540` (`18.0s` total):

| Code | Frames | Duration | Marker | Scene |
|---|---|---:|---|---|
| `S01` | `1–39` | `1.30s` | `S01_ELECTRONICS` | The First Signal |
| `S02` | `40–96` | `1.90s` | `S02_ENGINE` | Engineering the Engine |
| `S03` | `97–144` | `1.60s` | `S03_VEHICLE` | Building the Vehicle |
| `S04` | `145–195` | `1.70s` | `S04_SOLAR_BATTERY` | Power of Sustainability |
| `S05` | `196–240` | `1.50s` | `S05_ROBOT_INSTALL` | Robotic Battery Installation |
| `S06` | `241–285` | `1.50s` | `S06_ACTIVATION` | The Car Comes Alive |
| `S07` | `286–345` | `2.00s` | `S07_BRIDGE` | Building the Bridge |
| `S08` | `346–396` | `1.70s` | `S08_BUILDING` | Entering the Institution |
| `S09` | `397–465` | `2.30s` | `S09_LAB_BEAKER` | Scientific Discovery |
| `S10` | `466–540` | `2.50s` | `S10_BRANDING` | The Exhibition Reveal |

*(Provisional; adjustable during `EI-27` for physical readability.)*

---

## 6. Editorial Short Website Cut Strategy (No 2x Speedup)

Separate `SHORT_CUT_BEATS` edit (`7–9s` target budget, **actual sum = `246` frames = `8.2s`** @ `30 FPS`, verified by `validate_scene.py`):
- Circuit activation (`14–39`)
- Engine pistons in motion (`62–91`)
- Solar battery charging (`162–191`)
- Robotic battery installation (`204–236`)
- Car crossing completed bridge (`308–345`)
- Laboratory beaker ripple (`424–458`)
- `RRGI EXHIBITION 2026` reveal (`486–539`)

---

## 7. Render Quality Profiles (Integrated-GPU Safe)

Target hardware: `Intel Core i5-13420H` · `Intel(R) UHD Graphics` (integrated) · `15.6 GB` RAM.

| Profile | Resolution | FPS | Samples | Shadows | Motion Blur | Volumetrics | Camera |
|---|---|---:|---:|---|---|---|---|
| `DRAFT` | `640×360` | 30 | 16 | Off | Off | Off | `CAM_Desktop_Main` |
| `PREVIEW` | `960×540` | 30 | 32 | `1024` | Off | Off | `CAM_Desktop_Main` |
| `FINAL_DESKTOP` | `1920×1080` | 30 | 64 | `2048` | On | Off | `CAM_Desktop_Main` |
| `FINAL_MOBILE` | `1080×1920` | 30 | 64 | `2048` | On | Off | `CAM_Mobile_Main` |

`render_preview.py` enforces a safety cap (`MAX_PREVIEW_FRAMES_DEFAULT = 45`) and accepts only `DRAFT` or `PREVIEW` so full renders cannot start accidentally before `EI-28`.

---

## 8. Video Encoding Strategy (EI-28)

Planned H.264 MP4 outputs (`yuv420p`, `bt709`, `+faststart`, muted/`-an`):
- `engineering-journey-full-desktop.mp4` (`1920×1080`, CRF 21)
- `engineering-journey-full-mobile.mp4` (`1080×1920`, CRF 22)
- `engineering-journey-intro-desktop.mp4` (`1920×1080`, CRF 22)
- `engineering-journey-intro-mobile.mp4` (`1080×1920`, CRF 23)
- Optional VP9 WebM (`--include-webm`, CRF 33) + WebP posters (`desktop`, `mobile`).

---

## 9. Website Integration Boundary & Asset Separation

- Created typed frontend config: `src/config/engineeringIntro.ts` (`enabled: false`, `hasAvailableMedia: false`, all source URLs set to `null`).
- Zero broken `<video>` requests are issued; `BrandedEntrance.tsx` retains `EI-02`'s safe `'static-placeholder'` mode until real compressed files are placed under `public/media/engineering-intro/` in `EI-28`/`EI-29`.
- Raw `.blend`, PNG sequences, and preview frames remain strictly outside `public/`.

---

## 10. Known Limitations & EI-04 Readiness

- **Unperformed runtime checks:** Live Blender scene initialization, `bpy` API execution, Eevee still preview render, and FFmpeg video encoding cannot run until Blender and FFmpeg are installed.
- **Tagline decision still open before `EI-26`:** `engineeringIntro.ts` currently reuses `MENU_EDITORIAL_META.statement` (`"Where bold ideas step off the page and into the room."`).
- **EI-04 readiness:** Python architecture, configs, collections, material specs, camera framing conventions, timeline markers, and validation suite are ready. Installing Blender (`winget install BlenderFoundation.Blender`) enables live scene preview execution starting in `EI-04`.
