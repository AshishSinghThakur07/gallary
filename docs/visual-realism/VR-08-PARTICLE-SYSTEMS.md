# VR-08 — Advanced Particle Systems & Atmospheric Details

- **Preloader (Blender):** Added deterministic `PARTICLE_PRESETS` in `cinematics/engineering-journey/realism/vr_presets.py` covering `industrial_dust` (`120`, OFF in draft), `pcb_signal_markers` (`24`), `road_dust_off_pavement` (`64`, OFF in draft), `lab_suspended_dust` (`50`), and `beaker_bubbles` (`48`, upward buoyancy `0.35`). **Strictly zero fault/welding sparks during normal manufacturing, gripping, assembly, or battery charging.**
- **Volumetrics:** Localized opt-in scattering box (`density=0.004`, OFF in `DRAFT`/`PREVIEW`) in `realism/atmospheric_effects.py`.
- **Homepage sections:** Intentionally kept clean — zero gratuitous always-running CSS/WebGL particle layers added over editorial content.
- **Status:** Config presets implemented; particle motion visual review **NOT VERIFIED** pending Blender install. Production build not run.
