# EI-04 — Unified Cinematic Environment & Material System

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-04` — Environment Foundation, Material Library, Lighting & Color Management  
**Date:** `2026-12-28`  
**Website Modifications:** None (`EI-02` Architectural View untouched)  
**Production Website Build Executed:** None  
**Blender Preview Frames Rendered:** **None** (Blender is not installed locally — see Section 6)

---

## 1. Creative Art Direction & Master Color Hierarchy

Visual language blends **industrial product visualization**, **precision architectural miniature models**, **clean mechanical assembly**, and **controlled cinematic studio lighting** — avoiding flat image planes, toy-like primitives, and clutter.

Primary colors verified verbatim from `src/styles/tokens.css`:

| Role | Token | Hex | Usage |
|---|---|---|---|
| Studio & structural contrast | `--palette-navy` | `#101B35` | Ground plane, mounting bases, structural frames |
| Elevated steel/navy | `--palette-navy-muted` | `#243354` | Robotic joints, engine mounts, dark chassis beams |
| Architectural & body primary | `--palette-ivory` | `#F7F4EC` | Research building, lab interior, datum trim |
| Subtle ivory | `--palette-ivory-subtle` | `#EFEAE0` | Road lane stripes, subtle matte inlays |
| Recurring robotic accent | `--palette-orange` | `#FF8500` | Robot arm housing, controlled indicators, brand accents |
| Sparingly used cue | `--palette-red` | `#C93632` | Emergency stop / fine caliper accents |
| Concrete / technical neutral | `--border-technical-arch` | `#B8BDC5` | Bridge piers, foundations, abutments |

---

## 2. Reusable Material Library (`config/material_config.py` & `modules/materials.py`)

**23 total declarative PBR specs** (all **18 canonical EI-04 IDs** + 5 supporting civil/identity accents), built via a cached Principled BSDF factory supporting both **Blender 3.6 LTS** and **Blender 4.x** socket names (`Transmission Weight`/`Transmission`, `Coat Weight`/`Clearcoat`, `Coat Roughness`/`Clearcoat Roughness`, `Emission Color`/`Emission`, `Specular IOR Level`/`Specular`). Micro-detail uses conservative `NoiseTexture(Detail=3)` → `MapRange`/`Bump` nodes with **zero 4K image textures**.

| Group | Material ID | Base Hex | Metallic | Roughness | Key Spec |
|---|---|---|---:|---:|---|
| Identity | `MAT_IndustrialNavy` | `#101B35` | 0.08 | 0.72 | Studio floor, bay plinth, structural contrast |
| Architecture | `MAT_ArchitecturalIvory` | `#F7F4EC` | 0.02 | 0.78 | Walls, trim, interior counters |
| Robotics | `MAT_SignatureOrange` | `#FF8500` | 0.10 | 0.36 | Clearcoat `0.28`, subtle emission `0.06` |
| Mechanical | `MAT_BrushedAluminum` | `#C4C9D0` | 0.94 | 0.28 | Pistons, hubs, connectors (`noise=64`) |
| Mechanical | `MAT_DarkSteel` | `#243354` | 0.78 | 0.40 | Joints, mounts, chassis (`noise=28`) |
| Mechanical | `MAT_MachinedMetal` | `#8D96A3` | 0.92 | 0.24 | Crankshaft, gears, rods (`noise=85`) |
| Automotive | `MAT_BlackRubber` | `#181C23` | 0.00 | 0.86 | Tires, gripper pads, cable jackets |
| Automotive | `MAT_AutomotivePaint` | `#F4F0E6` | 0.14 | 0.24 | Pearl-ivory hybrid body, `coat=0.85`, `coat_rough=0.06` |
| Automotive | `MAT_AutomotiveGlass` | `#182236` | 0.12 | 0.06 | Dark panoramic glass (`alpha=0.72`, `trans=0.45`) |
| Electronics | `MAT_CopperConductor` | `#C87D4B` | 0.96 | 0.25 | Traces, busbars, windings |
| Electronics | `MAT_CircuitBoard` | `#12283C` | 0.14 | 0.50 | Dark solder-mask PCB substrate |
| Electronics | `MAT_StatusIndicator` | `#FF8500` | 0.00 | 0.20 | Restrained emission `2.8` (charge bars / LEDs) |
| Energy | `MAT_SolarCell` | `#162C5B` | 0.58 | 0.18 | Dark PV blue with `coat=0.65` glazing |
| Energy | `MAT_BatteryHousing` | `#2D3440` | 0.46 | 0.48 | Industrial graphite enclosure |
| Civil | `MAT_Concrete` | `#B8BDC5` | 0.00 | 0.84 | Bridge piers & foundations |
| Civil | `MAT_RoadAsphalt` | `#252A33` | 0.00 | 0.88 | Fine-aggregate roadway (`noise=48`) |
| Laboratory | `MAT_LaboratoryGlass` | `#EAF1F6` | 0.00 | 0.04 | Borosilicate glass (`trans=0.88`, `ior=1.50`) |
| Laboratory | `MAT_ScientificLiquid` | `#FF8500` | 0.00 | 0.06 | Stylized amber beaker liquid (`emiss=0.45`) |
| Supporting | `MAT_RoadMarking`, `MAT_RiverWater`, `MAT_TerrainBase`, `MAT_VegetationSubtle`, `MAT_EditorialRedAccent` | — | — | — | Lane stripes, river, terrain, muted foliage, sparing red cue |

*(All original vehicles/buildings remain original conceptual designs — zero commercial logos or unverified building reconstructions.)*

---

## 3. Connected Environment Zones (`config/environment_config.py`)

Zones `C → E → F → G` progress strictly forward along **`+Y`** (`VEHICLE_FORWARD_AXIS = "+Y"`):

| Zone | Name | Collection | Origin `(X, Y, Z)` | Footprint `(W × L × H m)` |
|---|---|---|---|---|
| `ZONE_A` | Electronics & Controller Bench | `01_ELECTRONICS` | `(-8.0, -3.5, 0.0)` | `2.6 × 2.2 × 1.2` |
| `ZONE_B` | Mechanical Assembly Workstation | `03_MECHANICAL_ENGINE` | `(-4.2, -1.6, 0.0)` | `2.8 × 2.8 × 2.2` |
| `ZONE_C` | Hybrid Vehicle Assembly Station | `04_VEHICLE` | `(0.0, 0.0, 0.0)` | `4.4 × 6.4 × 2.6` |
| `ZONE_D` | Renewable Energy Charging Station | `05_SOLAR_ENERGY` | `(4.6, 0.6, 0.0)` | `3.8 × 4.8 × 2.8` |
| `ZONE_E` | Vehicle Departure Roadway | `07_INFRASTRUCTURE` | `(0.0, 12.0, 0.0)` | `6.4 × 16.0 × 1.2` |
| `ZONE_F` | Bridge & River Infrastructure | `07_INFRASTRUCTURE` | `(0.0, 31.0, 0.0)` | `14.0 × 22.0 × 7.2` |
| `ZONE_G` | Institutional Research Building | `08_ARCHITECTURE` | `(0.0, 56.0, 0.0)` | `20.0 × 14.0 × 8.8` |
| `ZONE_H` | Scientific Laboratory Interior | `10_LABORATORY` | `(0.0, 57.5, 0.15)` | `9.0 × 7.0 × 3.8` |

`modules/environment.py` builds the clean studio ground (`96m`), chamfered assembly bay pad (`18m × 14m`, bevel `8mm/2 seg`), Warm Ivory datum strip, Signature Orange centerline guide, and non-rendered `CTRL_ZONE_*_Origin` empties inside `14_CONTROLS`.

---

## 4. Lighting Architecture & Color Management

- **4-Light Eevee Rig** (`MAX_LIGHTS_BUDGET = 6`, zero volumetrics, shadow casting limited to Key & Rim):
  - `LGT_Key_Warm`: Area `4.6m`, `720 W`, warm white `(1.0, 0.96, 0.90)`, shadow ON
  - `LGT_Fill_Cool`: Area `6.2m`, `250 W`, cool `(0.82, 0.89, 1.0)`, shadow OFF
  - `LGT_Rim_Cool`: Area `3.6m`, `380 W`, cool `(0.90, 0.94, 1.0)`, shadow ON
  - `LGT_Practical_Orange`: Area `1.8m`, `65 W`, orange bounce `(1.0, 0.56, 0.14)`, shadow OFF
- **Color Management:** `display_device = "sRGB"`, `exposure = 0.0`, `gamma = 1.0`; prefers **`AgX`** (`"AgX - Medium High Contrast"`) on Blender 4.0+ with automatic **`Filmic`** (`"Medium High Contrast"`) fallback on Blender 3.6 LTS. Note: AgX gently desaturates high-chroma highlights — Signature Orange (`#FF8500`) perception should be checked visually against the website once Blender is installed.

---

## 5. Material Validation Scene (`scripts/build_material_validation.py`)

Isolated `.blend` (`blender/working/ei04-material-validation.blend`, **never** linked into the final film) placing 9 representative objects on a neutral Deep Navy plinth: `MAT_AutomotivePaint`, `MAT_SignatureOrange`, `MAT_BrushedAluminum`, `MAT_MachinedMetal`, `MAT_BlackRubber`, `MAT_LaboratoryGlass` (cylinder), `MAT_SolarCell` (angled panel), `MAT_ArchitecturalIvory`, and `MAT_Concrete`.

```powershell
# Once Blender is installed:
blender --background --python cinematics/engineering-journey/scripts/build_material_validation.py -- --render-still
```

---

## 6. Actual Verified Checks vs. Unrendered Previews

- **Executed & Verified (standalone Python 3.11):**
  - `py_compile` across all Python source files (results recorded in EI-04 report).
  - `validate_scene.py --dry-run-config` checks all **18 canonical material IDs**, **23 total specs**, **9 validation swatches**, PBR `[0,1]` bounds, hex→linear conversion, **8 spatial zones (`A–H`)** with strict `+Y` continuity (`C → E → F → G`), lighting cap (`4 <= 6`), and color-management metadata.
- **NOT EXECUTED (blocked — Blender not installed):**
  - Live `bpy` shader node creation, `AgX`/`Filmic` enum verification, `build_material_validation.py --render-still` preview (`ei04_materials_draft.png`), and visual orange/ivory/glass swatch evaluation against website tokens.

---

## 7. Known Limitations & EI-05 Readiness

- Blender & FFmpeg remain uninstalled locally; visual shader checks (clearcoat response, glass refraction, AgX orange saturation, contact shadow softness) must run immediately after Blender is installed.
- **EI-05 readiness:** **Ready** to define the continuous cinematic camera rig & keyframe coordinates across Zones `A–H` (`config/camera_config.py` & `modules/camera.py`).
