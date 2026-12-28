# VR-06 — Cinematic Soft Shadows & Physical Grounding

- **Preloader (Blender):** `realism/lighting_rig.py` preserves the 4-light Eevee rig (`LGT_Key_Warm` shadow ON, `LGT_Fill_Cool` OFF, `LGT_Rim_Cool` shadow ON, `LGT_Practical_Orange` OFF) and enables contact shadows (`distance=0.25 m`) scaled across `DRAFT`/`PREVIEW`/`FINAL_*`.
- **7 Homepage Animations (`#exhibition`):** Confirmed `StudioLighting.tsx` uses bounded directional shadow frustum (`±4.2`, `shadow-bias=-0.0003`, `shadow-normalBias=0.018`, `frames=1` ContactShadows).
- **Architectural View (`EI-02`):** Confirmed `ExhibitionLighting.tsx` scales `shadowMapSize` by quality tier (`BALANCED: 1024`), bounded frustum, and stops frames when idle (`frameloop="demand"`).
- **Status:** Temporal shadow-stability motion review across frames **NOT VERIFIED** pending Blender install. Production build not run.
