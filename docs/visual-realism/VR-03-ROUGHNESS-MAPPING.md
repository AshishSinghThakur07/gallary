# VR-03 — Roughness Mapping & Material Reflections

- **Preloader (Blender):** Implemented `MapRange` roughness mapping (`realism/roughness_mapping.py`) enforcing `ROUGHNESS_RANGES` (`config/realism_config.py`: piston `0.15–0.30`, machined steel `0.22–0.40`, brushed aluminum `0.28–0.48`, cast block `0.48–0.72`, robot paint `0.32–0.52`, rubber `0.60–0.85`, concrete `0.70–0.95`), plus selective anisotropy (`ANISOTROPIC_MATERIALS`).
- **7 Homepage Animations (Real-time Three.js `#exhibition`):** Attached calibrated grayscale `roughnessMap`s (`THREE.NoColorSpace`) with scalar `roughness: 1.0` multiplier across `SharedMaterials.ts` (`brushedAluminum 0.28–0.44`, `stainlessTrim 0.18–0.32`, `graphite 0.48–0.68`, `graphiteDark 0.56–0.76`, `copper 0.24–0.38`, `technicalBlue 0.34–0.48`).
- **Status:** True metallic vs non-metallic separation verified in config & source; side-by-side rendered comparisons **NOT VERIFIED** pending Blender install. Production build not run.
