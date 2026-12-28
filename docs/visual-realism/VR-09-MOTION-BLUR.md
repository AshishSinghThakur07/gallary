# VR-09 — Physical Motion Blur & Cinematic Movement

- **Preloader (Blender):** `SHOT_SHUTTER_TABLE` in `cinematics/engineering-journey/realism/vr_presets.py` sets shot-specific shutter fractions (`mechanical_demo: 0.22`, `grip_contact: 0.12`, `robotic_transfer: 0.32`, `automotive_tracking: 0.42`, `architectural_slow: 0.16`, `beaker_droplet: 0.28`), applied via `realism/camera_optics.py`. Disabled in `DRAFT`/`PREVIEW`.
- **F-Curve continuity:** `AUTO_CLAMPED` Bezier across cameras & robot poses; `LINEAR` across uniform baked `EI-09` crank-slider frames; `CONSTANT` on `CHILD_OF` attachment switches so zero blur-streak teleportation occurs on grip/release.
- **Homepage Web:** Uses physically smooth easing & GSAP/RAF motion rather than expensive CSS blur filters (zero text/nav blurring).
- **Status:** Blur vs non-blur visual comparisons **NOT VERIFIED** pending Blender install. Production build not run.
