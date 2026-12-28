# VR-13 — Volumetric Light Streams & Atmospheric Scattering

**Project:** RRGI EXHIBITION 2026

## Scene Classification (`VOLUMETRIC_SCENE_PROFILES` in `realism/vr_batch2_presets.py`)
Localized volume boxes (`realism/atmospheric_effects.py`) are configured per storytelling zone instead of uniform global fog:

| Scene Class | Density | Anisotropy | Bounds Mode | `DRAFT` / `PREVIEW` | `FINAL` | Mobile / WebGL |
|---|---:|---:|---|---|---|---|
| `industrial_environment` | `0.0040` | `0.45` | `localized_box` | OFF | ON | `baked_gradient` |
| `mechanical_closeup` | `0.0008` | `0.30` | `localized_box` | OFF | ON | `disabled` |
| `solar_installation` | `0.0025` | `0.58` | `localized_box` | OFF | ON | `gradient_card` |
| `bridge_environment` | `0.0018` | `0.42` | `distance_perspective` | OFF | ON | `linear_fog` |
| `institutional_building` | `0.0022` | `0.48` | `corridor_window_beam` | OFF | ON | `baked_gradient` |
| `scientific_laboratory` | `0.0015` | `0.50` | `window_shaft` | OFF | ON | `disabled` |

## Homepage & Real-Time Application
- **HP-03 (`StudioEnvironment.tsx`):** Uses lightweight linear distance `<fog args={[bgMid, 16, 40]} />` plus custom cyclorama upper-left studio glow — zero volumetric ray marching.
- **Ordinary website DOM/SVG/CSS (`HP-02`, `HP-04`–`HP-07`):** Strictly zero global fog.
- **Particle Coupling (`VR-08`):** Sparse dust presets remain separate (`max_count <= 120`, zero manufacturing sparks); never double-counted with fog density.

## Verification
- `quality_validation.py` asserts `draft_enabled == False` and `preview_enabled == False` for every scene class.
- Temporal stability / volumetric shaft visual A/B comparisons: `BLOCKED` (Blender unavailable).
