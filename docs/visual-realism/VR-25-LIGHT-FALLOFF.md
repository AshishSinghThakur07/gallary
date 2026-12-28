# VR-25 — Physical Light Falloff & Natural Illumination

**Project:** RRGI EXHIBITION 2026

## Policy (`LIGHT_FALLOFF_POLICY` in `realism/vr_batch3_presets.py`)
- **Localized sources (point, spot, area):** physical `inverse_square` attenuation native to Blender Cycles/Eevee and Three.js `0.188.0`.
- **Directional sunlight:** explicitly exempt (`sun_directional_exempt = True`) across solar, roadway, bridge, and arrival shots.
- **Electronic indicators / LEDs:** emissive appearance only (`led_indicators_emissive_only = True`) — zero wasteful per-LED dynamic point lights.
- **Real-time dynamic point light budget:** capped at `<= 2` (enforced `<= 4` by `quality_validation.py`); current `HP-03` `StudioLighting.tsx` uses **0** point lights (`ambient` + `hemisphere` + `3` directional + `Environment`).
- **Automotive headlights (future `EI-11`–`EI-17`):** restrained directional cone, zero exaggerated laser beams.

## Verification
- Exposure & near-vs-far attenuation check: `BLOCKED` (Blender unavailable).
