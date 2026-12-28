# VR-04 — Ambient Occlusion & Contact Depth

- **Preloader (Blender):** Opaque-only `ShaderNodeAmbientOcclusion` (`samples=8`, gentle `0.22` multiply) wired in `realism/material_library.py` (skips glass/emissives to prevent double darkening). Added scale-dependent radii (`AO_DISTANCE_BY_SCALE_M` in `realism/vr_presets.py`: electronics `0.035 m`, engine `0.14 m`, robotics `0.24 m`, automotive `0.36 m`, lab `0.12 m`, architecture `0.85 m`, bridge `1.40 m`).
- **7 Homepage Animations (`#exhibition`):** Confirmed `StudioLighting.tsx` already provides grounded one-shot `ContactShadows` (`opacity=0.48`, `blur=2.1`, `frames=1`, `color="#060A13"`).
- **Architectural View (`EI-02`):** Uses R3F shadow receiver plane under plinth/stalls (no heavy screen-space AO post-processing).
- **Status:** AO-disabled vs AO-enabled visual comparisons **NOT VERIFIED** in Blender. Production build not run.
