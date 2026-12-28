# VR-28 — Scientific Fluid Simulation & Liquid Realism

**Project:** RRGI EXHIBITION 2026

## Selected Strategy: **Option B — Deterministic Procedural Liquid Mesh**
Avoids multi-GB high-resolution fluid caches on ASUS Vivobook 16 class hardware (`Intel UHD Graphics`, `15.6 GB RAM`) while delivering crisp, reproducible macro droplet formation, gravity fall, damped radial ripples, and clean `EI-26` branding handoff.

## Created Reusable Modules (`cinematics/engineering-journey/`)
- [fluid_config.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/config/fluid_config.py): beaker geometry (`outer_r 55 mm`, `wall 3.5 mm`, `liquid_z 95 mm`, `meniscus 2.2 mm`), droplet timing (`gather 412` → `elongate 424` → `separate 436` → `impact 452` → `settle 528`), `18` bubbles, stylized `#DCEAF2 → #FF8500` transition (`stylized_illustrative_only: True` — fictional illustrative visualization), and `EI26_HANDOFF_CONTRACT`.
- `modules/laboratory/`: `liquid_surface.py` (`0.4 mm` inward glass clearance + capillary meniscus), `droplet.py`, `liquid_ripples.py` (damped radial wave fading smoothly at wall), `liquid_bubbles.py` (seeded tracks), `liquid_materials.py` (delegates directly to `realism/material_library.py`).
- [liquid_motion.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/animation/liquid_motion.py): `bpy`-free gravity-accelerated droplet evaluator + offline validator.

## Homepage Application
- `CivilEngineeringScene.tsx` water channel continues using lightweight fragment-shader dual-sine ripples (`WATER_FRAG`) — zero Blender fluid meshes shipped to browser.

## Verification
- Offline numerical validation (`animation/liquid_motion.py`) verifies downward gravity acceleration (`z_448 < z_440`), exact surface impact alignment (`z_452 == 0.095 m`), zero wall clipping (`ripple_wall_470 == 0`), ripple damping, `18` deterministic bubble tracks, and valid `BRANDING_TRANSITION_TARGET` handoff (`frame 506`).
- Rendered visual inspection & `EI-24`/`EI-25` scene assembly: `BLOCKED` (no Blender) / `PREPARED FOR FUTURE MODULE`.
