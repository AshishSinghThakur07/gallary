# EI-R01 — Advanced Cinematic Realism Refinement

**Project:** `RRGI EXHIBITION 2026`  
**Phase:** `EI-R01` — Universal Realism Layer (`EI-04`–`EI-10` Upgrade + `EI-11`–`EI-30` Standards)  
**Date:** `2026-12-28`  
**Hardware:** `Intel Core i5-13420H` (`8C/12T`) · **`Intel(R) UHD Graphics`** · `15.6 GB` RAM  
**Blender / Renderer:** **Not installed locally** (code supports Blender 3.6 LTS `BLENDER_EEVEE` & 4.2+ `BLENDER_EEVEE_NEXT`, plus `CYCLES` CPU reference path)  
**Website Modifications:** None (`EI-02` untouched; no production build run)  
**Before/After Rendered Previews:** **None** (blocked by missing local Blender binary)

---

## 1. Unified Realism Architecture (Zero Duplicate Material Libraries)
- `config/realism_config.py` — centralized noise tiers, roughness ranges, cylinder segment budgets, 21 preset aliases onto `config/material_config.py`, anisotropic targets, AO weights, shutter values, color grade, future automotive/human/glass/particle/volumetric presets, 4 render profiles, and `QUALITY_SCORECARD_CATEGORIES`.
- `modules/materials.py` upgraded to delegate directly to `realism/material_library.py` — existing `EI-04`–`EI-10` scripts automatically inherit Object-space micro-imperfections, selective anisotropy, and gentle contact AO (`0.22`) with zero code churn.
- `realism/` modules: `procedural_surfaces.py`, `surface_imperfections.py`, `normal_mapping.py`, `roughness_mapping.py`, `material_library.py`, `geometry_refinement.py`, `lighting_rig.py`, `environment_lighting.py`, `atmospheric_effects.py`, `camera_optics.py`, `color_management.py`, `render_profiles.py`, `quality_validation.py`.
- Central inheritance spec: `cinematics/engineering-journey/REALISM-STANDARDS.md`.

## 2. Implemented Realism Standards (vs. Unverified Visuals)
- **Procedural noise & roughness:** 3-tier Object-space (`macro 2.5–6`, `medium 14–32`, `micro 64–120`) + `MapRange` roughness clamping (zero texture swimming or dirty weathering).
- **Normal mapping:** Restrained procedural `Bump` (`<= 0.18`) + `Non-Color` tangent-space helper.
- **Selective anisotropy & machining marks:** Circular wave rings for `MAT_PolishedPiston`, brushed linear grain for aluminum/steel, none on paint/rubber/concrete.
- **Environment lighting:** Procedural studio softbox world using `LightPath.IsCameraRay` (Deep Navy camera backdrop + soft reflection dome; zero unverified HDRI downloads).
- **Shadows & AO:** Soft penumbra contact shadows on Key/Rim + subtle opaque-only `ShaderNodeAmbientOcclusion` (`0.22`, `0.18 m`).
- **Ray tracing & GI:** Opt-in `EEVEE_NEXT` raytracing/SSR strictly in `FINAL_EEVEE` (`hasattr` guarded); `FINAL_CYCLES` CPU path capped at `6` bounces + denoising for reference hero frames. *(Rasterized Eevee reflections are NOT described as full path-traced GI.)*
- **Volumetrics & particles:** Bounded low-density volume (`0.004`) strictly disabled on `DRAFT`/`PREVIEW`; **zero manufacturing fault sparks**.
- **Motion blur & optics:** Shutter `0.35` default, `0.22` mechanical hero (prevents piston/gripper smear); selective DOF; `AgX` (`Filmic` fallback) + gentle fog glare only (no grain, CA, or vignette).

## 3. Quality Acceptance Scorecard (Strict Evidence Policy)
All 15 categories (`geometry_quality`, `surface_realism`, `material_differentiation`, `mechanical_accuracy`, `physical_movement`, `reflection_quality`, `contact_shadows`, `global_illumination`, `camera_motion`, `lighting_composition`, `cinematic_color`, `atmospheric_depth`, `temporal_stability`, `rendering_efficiency`, `overall_visual_consistency`): **`NOT VERIFIED`** — Blender is not installed locally, so zero before/after frames have been rendered or visually inspected.

## 4. Known Limitations & EI-11 Readiness
- Blender and FFmpeg remain absent locally; visual before/after validation (PCB, processor, robot, gripper, engine, crankshaft, pistons, workstation), Eevee vs. Cycles render-time benchmarks on Intel UHD Graphics, and temporal stability reviews remain pending Blender installation.
- **EI-11 readiness:** **Ready** to model the original hybrid vehicle chassis, suspension, axles, and wheels inheriting `REALISM-STANDARDS.md` (`EI-11`).
