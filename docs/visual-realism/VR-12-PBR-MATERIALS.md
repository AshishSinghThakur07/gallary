# VR-12 — Advanced PBR Texture & Material System

**Project:** RRGI EXHIBITION 2026  
**Scope:** Unified material library without duplicate competing dictionaries.

## Material Architecture
- **Blender Preloader:** Single authoritative library `realism/material_library.py` consuming canonical specs from `config/material_config.py` (`18` canonical + `5` supporting = `23` specs) and `21` preset aliases (`config/realism_config.py`). Extended declaratively by `realism/vr_batch2_presets.py`:
  - `PBR_CHANNELS_SUPPORTED` (`13` channels: base color, roughness, metallic, normal, AO, height, coat, coat roughness, anisotropy, transmission, IOR, emission, subsurface).
  - `NON_COLOR_DATA_MAPS`: `normal`, `roughness`, `metallic`, `ambient_occlusion`, `height` (strictly linear / `Non-Color` / `THREE.NoColorSpace`).
  - `TEXTURE_RESOLUTION_STRATEGY`: `256–512` (secondary props), `512–1024` (standard objects), `1024–2048` (hero cinematic surfaces).
  - `MATERIAL_COLLECTION_MAP`: maps `industrial`, `automotive`, `scientific`, and `architectural` collections onto existing canonical `MATERIAL_SPECS` IDs — zero duplicate material dictionaries.
- **Real-Time Homepage Three.js Upgrades (Completed in Batch 02):**
  - Reused globally cached `128×128` tileable `NoColorSpace` procedural normal + roughness maps (`shared/proceduralTextures.ts`, only **7** shared cache pairs across the entire app, zero per-scene map disposal leaks) in:
    - `SharedMaterials.ts` (VR-01..VR-03),
    - `overviewMaterials.ts` (`platformTop`, `platformMid`, `graphite`, `graphiteDark`, `steel`, `aluminum`, `copper`, `concrete`, `concreteDark`),
    - `mechanicalMaterials.ts` (`blockGraphite`, `blockMachined`, `linerSteel`, `crankSteel`, `pistonAluminum`, `rodForged`, `headAluminum`, `valveCover`, `gearDrive`, `gearDriven`, `copperBearing`),
    - `roboticsMaterials.ts` (`housingGraphite`, `housingDark`, `aluminum`, `steel`, `workstationDeck`, `fixturePlate`, `alignmentBrass`; `armOrange` stays smooth dielectric clearcoat!),
    - `civilMaterials.ts` (`concrete`, `concreteDark`, `steelGirder`, `asphalt`).
  - Selective `MeshPhysicalMaterial` retained ONLY where clearcoat adds real value (`armOrange`, `orangePainted`, `biotechTeal`, `backboneA`, `backboneB`, `solarBlue`); zero expensive screen transmission spam across scenes.

## Physical Material Classification
- Exposed metals (`aluminum`, `steel`, `copper`, `crankSteel`): `metalness 0.80–0.96`.
- Painted coatings (`MAT_SignatureOrange`, `MAT_AutomotivePaint`, `armOrange`): dielectric base (`0.06–0.14`) + controlled clearcoat (`0.28–0.85`).
- Concrete / asphalt / rubber: strictly nonmetallic rough (`metalness 0.0–0.05`, `roughness 0.78–0.94`).
- Glass / scientific liquids: controlled optical IOR (`1.50` borosilicate, `1.52` auto glass, `1.33–1.34` liquid).

## Unavailable Inputs & Verification
- No external HDRI or downloaded photographic texture packs added.
- **Status:** Blender config `IMPLEMENTED` / validation renders `BLOCKED` (no Blender); Homepage Three.js PBR upgrades `IMPLEMENTED` (ESLint + TypeScript verified, browser screenshot `NOT TESTED`); Automotive/lab hero variants `PREPARED FOR FUTURE MODULE`.
