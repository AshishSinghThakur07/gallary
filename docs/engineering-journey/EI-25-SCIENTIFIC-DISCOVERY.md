# EI-25 — Scientific Discovery & Liquid-to-Branding Handoff

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline validation **`IMPLEMENTED`** · Combined `EI-21`–`EI-25` preview **`BLOCKED`** (Blender/FFmpeg not installed).

## Scientific Presentation Policy
- Entirely **illustrative fictional visualization** (`IS_ILLUSTRATIVE_FICTIONAL_EXPERIMENT = True`): zero real chemical procedures, concentrations, or hazard claims.

## Created Modules (Reusing `VR-28` Option B Procedural Fluid System)
- `config/experiment_visual_config.py` (extended provisional working runtime **`750 frames / 25.0s @ 30 FPS`** — reconciled in `EI-27`; `config/animation_config.py` left untouched)
- `modules/laboratory/{liquid_volume,droplet_geometry,ripple_geometry,bubble_system,illustrative_color_mixing}.py`
- `animation/{pipette_interaction,droplet_animation,liquid_impact,laboratory_discovery,ripple_branding_handoff}.py`
- `scripts/validate_batch05.py`

## Complete Storytelling Journey (`EI-06` → `EI-25`)
Electronics (`PCB`) → Robotics (`6-DOF rail arm`) → Mechanical (`inline-4 slider-crank`) → Automobile (`RHD hybrid crossover`) → Electrical (`motor + battery`) → Sustainability (`solar canopy`) → Civil (`cable-stayed bridge`) → Architecture (`research facility`) → Human Experience (`student exit & walk`) → Applied Science (`droplet, damped ripple, stylized #DCEAF2 → #FF8500 mix, 18 bubbles`).

## Focus Progression & `EI-26` Branding Handoff
- Focus chain verified against `LAB_HANDOFF_ANCHORS`: `PIPETTE_GRIP` → `PIPETTE_TIP` → `DROPLET_IMPACT` → `LIQUID_SURFACE` → `RIPPLE_TARGET` → `BRANDING_TRANSITION_TARGET`.
- Camera transitions smoothly to top-down circular framing (`frames 680–710`) ready for **`EI-26`** Warm Ivory (`#F7F4EC`) / Deep Navy (`#101B35`) / Signature Orange (`#FF8500`) **`RRGI EXHIBITION 2026`** reveal (`frames 710–750`).

## Verification & Blockers
- `validate_batch05.py`: exit `0` (verified offline).
- Combined preview (`640×360`/`960×540`): **`BLOCKED`** — `blender` and `ffmpeg` are not installed locally.
- **Preservation:** Architectural View (`EI-02`), all 7 homepage animations, navigation, and `npm run build` untouched.
- **`EI-26` Readiness:** **READY**.
