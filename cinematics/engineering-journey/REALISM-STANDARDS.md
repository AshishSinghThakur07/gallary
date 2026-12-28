# RRGI EXHIBITION 2026 — Cinematic Realism Standards (`EI-11`–`EI-30`)

All future Engineering Journey modules MUST inherit these shared presets from `config/realism_config.py` and `realism/` (zero duplicate material libraries):

1. **Materials:** Import from `realism/material_library.py` (`build_all_realistic_materials()`). Use Object-space coordinates (`ShaderNodeTexCoord.Object`) so textures never swim. Never apply identical roughness/metallic values across steel, rubber, paint, and concrete.
2. **Anisotropy & Micro-imperfections:** Restrict anisotropy to brushed aluminum, machined steel, crankshaft, and piston crowns (`ANISOTROPIC_MATERIALS`). Keep scratches subtle — never weathered/damaged new machinery.
3. **Geometry & Bevels:** Distance-tiered cylinders (`12–24` bg, `24–48` mid, `48–96` hero); restrained micro-bevels (`realism/geometry_refinement.py`); clean normals.
4. **Lighting & World:** Procedural studio softbox (`realism/environment_lighting.py`, `LightPath.IsCameraRay`) + refined 4-light rig (`realism/lighting_rig.py`) with contact shadows. Zero unverified HDRI downloads.
5. **Optics & Post:** Moderate shutter (`0.35` default, `0.22` mechanical hero); selective DOF (`S01`, `S02`, `S04`, `S09`, `S10`); `AgX` (`Filmic` fallback); subtle glare only — zero grain, CA, or heavy vignette.
6. **Particles & Volumetrics:** Volumetrics OFF in `DRAFT`/`PREVIEW`; **zero fault sparks** during normal manufacturing actions.
7. **Automotive (`EI-11`–`EI-17`):** Wheel rotation strictly `θ = travel_distance / wheel_radius`; clearcoat warm-ivory paint; `3.5 mm` panel gaps; glass IOR `1.52`.
8. **Human (`EI-22`–`EI-23`):** Original student model, planted feet, natural gait, subtle skin SSS (`0.18`, non-waxy).
9. **Glass & Liquid (`EI-24`–`EI-25`):** Physical wall thickness, borosilicate IOR `1.50`, liquid IOR `1.33`, lightweight mesh ripples before expensive fluid sims.
10. **Hardware Target (Intel UHD Graphics, 15.6 GB RAM):** Iterate strictly in `DRAFT` (`640×360`) / `PREVIEW` (`1280×720` Eevee); evaluate `FINAL_EEVEE` vs `FINAL_CYCLES` in `EI-28`.


## Batch 02 Reusable Standards (`VR-11`–`VR-20` via `realism/vr_batch2_presets.py`)

11. **LOD & Automotive Geometry (`VR-11`):** Follow `LOD_PROFILES` (`48–96` hero / `24–48` mid / `12–24` low) and `AUTOMOTIVE_GEOMETRY_PRESETS` (`3.5 mm` panel gaps, `4.0 mm` headlight lenses, `45 mm` door frames, `48`-seg tires/rims).
12. **PBR Texture Color Management & Budgets (`VR-12`):** Secondary `256–512`, standard `512–1024`, hero `1024–2048`. Always interpret `normal`, `roughness`, `metallic`, `ambient_occlusion`, and `height` maps strictly as `Non-Color` / `THREE.NoColorSpace`.
13. **Volumetrics (`VR-13`):** Use localized scene-specific density from `VOLUMETRIC_SCENE_PROFILES` (`0.0008–0.0040`). Keep OFF in `DRAFT`, `PREVIEW`, and mobile/ordinary DOM.
14. **Selective Displacement (`VR-14`):** True displacement ONLY on `bridge_foundations`, `structural_concrete`, `terrain_contours`, `tire_tread`, and `liquid_ripples` mesh waves. Keep `mounting_pads`, `piston_travel_walls`, and `automotive_body_paint` strictly flat (`0.0 mm`).
15. **Scale-Aware Micro Bevels (`VR-15`):** Pick bevel width from `MICRO_BEVEL_WIDTHS_M` (`0.6 mm` electronics, `2.2 mm` engine, `3.5 mm` automotive, `5.0 mm` robot housing, `12.0 mm` architecture); preserve kinematic spacing.
16. **Directional Anisotropy (`VR-16`):** Linear brushed grain on housings/rails/brackets; circular lathe grain on piston crowns, flywheel faces, wheel hubs, and crankshaft journals; **never** anisotropic on `MAT_SignatureOrange` or cast crankshaft webs.
17. **Honest GI & Reflection Probes (`VR-17`, `VR-18`):** Never label Eevee probes or Three.js `PMREM` as path tracing. Place reflection probes on the 6 approved `SCENE_ANCHORS` zones with SSR fallback to cubemap/`PMREM`.
18. **Focus Targets (`VR-19`):** Reuse the 14 `FOCUS_*` identifiers bound directly to `SCENE_ANCHORS` — zero duplicate control empties. Keep wide shots (`S07`, `S08`) at `f/8–f/16` and never blur website branding/UI.
19. **SSS & Liquid Distinction (`VR-20`):** Reserve SSS strictly for `MAT_StudentSkin` (`0.18`, `scale=0.008`, non-waxy) and opt-in translucent caps/cloudy liquids. Keep textiles sheen-only (zero skin SSS), clear glass `IOR 1.50`, clear water `IOR 1.33`, and zero SSS on metals/paint/concrete/rubber/glass.


## Batch 03 Final Reusable Standards (`VR-21`–`VR-30` via `realism/vr_batch3_presets.py` & `config/fluid_config.py`)

20. **Optical Materials & Nested Dielectrics (`VR-21`):** Use `OPTICAL_MATERIAL_PRESETS` (`IOR 1.50` borosilicate, `1.52` auto/arch glass, `1.49` acrylic/headlight lens, `1.33` water). Always maintain `>= 0.4 mm` clearance between liquid meshes and inner glass walls. Keep student driver visible through windshield (`0.68` transmission).
21. **Contact Grounding (`VR-22`):** Track all `12` contact relationships (`CONTACT_SHADOW_RELATIONSHIPS`). Dynamic objects (`gripper`, `engine lift`, `vehicle`, `student`) must carry light-driven moving shadows — never baked static silhouettes left behind after lift-off.
22. **Clean Manufacturing Micro-Wear (`VR-23`):** Restrained new-equipment grain only (`MICRO_SCRATCH_PRESETS`); zero rust, dents, or artificially dirty optical glass.
23. **Native Fresnel & Physical Falloff (`VR-24`, `VR-25`):** Use native BSDF / Three.js PBR Fresnel (zero double-multiplied rim glow). Inverse-square decay on localized lights only; sun lights exempt; LEDs emissive-only (`<= 2` dynamic point lights in real-time scenes).
24. **Camera Inertia & Secondary Motion (`VR-26`, `VR-27`):** `AUTO_CLAMPED` Bezier motion with zero default camera shake. Rigid clamps never wobble; cable harnesses, engine mass, suspension pitch, and coat lag remain deterministic and damped.
25. **Fluid & Branding Handoff (`VR-28`):** Option B procedural mesh (`config/fluid_config.py`, `modules/laboratory/*`, `animation/liquid_motion.py`). Fictional illustrative `#DCEAF2 → #FF8500` color transition only — never claim real chemical procedure accuracy. Handoff to `EI-26` at `frame 506` (`BRANDING_TRANSITION_TARGET`).
26. **Single-Owner Kinematics (`VR-29`):** Every moving object has exactly ONE transform owner at a time. Engine slider-crank stays locked to `EI-09` (`2.78e-17` error); vehicle wheels obey `theta = d / r`; bridge supports precede deck and car; student feet never slide.
27. **Profiles, Video Prep & Verification Policy (`VR-30`):** Maintain all `8` profiles (`DRAFT`, `PREVIEW`, `FINAL_EEVEE`, `FINAL_CYCLES`, `REAL_TIME_HIGH`, `REAL_TIME_BALANCED`, `REAL_TIME_LOW`, `SVG_STATIC`). Prepare `10-bit` master → `bt709` `yuv420p` H.264/VP9 in `EI-28` only. **Never** report visual scores or FPS metrics without actual rendered frames or runtime measurements.
