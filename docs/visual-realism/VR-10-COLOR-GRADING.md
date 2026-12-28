# VR-10 — Professional Cinematic Color Grading

- **Brand palette verified verbatim (`src/styles/tokens.css`):** Deep Navy `#101B35`, Warm Ivory `#F7F4EC`, Signature Orange `#FF8500`, Editorial Red `#C93632`. Zero global CSS filter applied to website content or photographs.
- **Preloader (Blender):** `realism/color_management.py` uses `AgX` (`AgX - Medium High Contrast`, `Filmic` fallback on 3.6 LTS), `exposure=0.0`, `saturation=0.98`, gentle `FOG_GLOW` glare (`threshold=2.4`, `mix=-0.82`), zero film grain/CA/vignette. Added per-scene grade table (`SCENE_COLOR_GRADES` in `realism/vr_presets.py`: `electronics`, `robotics_mechanical`, `automotive`, `sustainability`, `civil_arch`, `human_lab`, `branding_handoff`).
- **Video output color metadata:** `encode_video.py` enforces `yuv420p`, `bt709` primaries/trc/colorspace matching browser HTML/CSS tokens.
- **Final branding handoff:** Prefer crisp HTML `RRGI EXHIBITION 2026` typography over baked video text.
- **Status:** Before/after color-grade comparison across Blender → encoded MP4 → browser **NOT VERIFIED** pending Blender & FFmpeg install. Production build not run.
