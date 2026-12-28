# VR-07 — Ray Tracing, Reflections & Global Illumination

- **Capability audit:** Local machine is `13th Gen Intel Core i5-13420H` + **`Intel(R) UHD Graphics`** (`15.6 GB` RAM), **no dedicated RTX GPU**, Blender not installed.
- **Blender Strategy (`realism/render_profiles.py`):**
  - `FINAL_EEVEE`: opt-in `use_raytracing` / `use_ssr` / `use_ssr_refraction` (`hasattr` guarded for Blender 3.6–4.2+). Rasterized Eevee approximations are explicitly **not** represented as full path-traced GI.
  - `FINAL_CYCLES`: CPU reference path (`max_bounces=6`, `diffuse=2`, `glossy=3`, `transmission=4`, denoising ON) reserved for hero reference frames if practical.
- **Homepage real-time strategy:** Zero path tracing on homepage; uses prefiltered PMREM / `<Lightformer>` environments + `ContactShadows` to keep Intel UHD smooth and responsive.
- **Status:** Eevee vs. Cycles reference comparison **NOT EXECUTED** (Blender not installed). Production build not run.
