# VR-24 — Fresnel Reflections & Viewing-Angle Realism

**Project:** RRGI EXHIBITION 2026

## Policy (`FRESNEL_POLICY` in `realism/vr_batch3_presets.py`)
- Rely strictly on **native Principled BSDF** (Blender) and **MeshStandardMaterial / MeshPhysicalMaterial** (Three.js) physical Fresnel curves.
- `allow_double_fresnel_multiply = False` (enforced by `quality_validation.py`): zero artificial glowing rim-light overlays multiplied over physically based conductors or clearcoat paints.
- Conductors (`metalness 0.80–0.96`) exhibit tinted metallic Fresnel; dielectrics (`paint`, `glass`, `solar glazing`, `rubber`, `concrete`) reflect uncolored environmental light at grazing angles based on `IOR`.
- Student driver remains legible through `MAT_AutomotiveWindshield` (`transmission 0.68`) and `MAT_AutomotiveWindow` (`0.45`).

## Verification
- Camera orbit Fresnel highlight sweep: `BLOCKED` (Blender unavailable). No custom fragment Fresnel shader overhead added to homepage WebGL scenes.
