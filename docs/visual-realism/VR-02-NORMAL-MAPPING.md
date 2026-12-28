# VR-02 — Advanced Normal Mapping & Micro Surface Detail

- **Preloader (Blender):** Implemented procedural `Bump` (`strength <= 0.18`, `distance = 0.006 m`) + `Non-Color` tangent-space `NormalMap` helper in `cinematics/engineering-journey/realism/normal_mapping.py`.
- **7 Homepage Animations (Real-time Three.js `#exhibition`):** Upgraded `src/components/engineering-illustrations/shared/SharedMaterials.ts` so all 6 shared industrial materials (`brushedAluminum`, `stainlessTrim`, `graphite`, `graphiteDark`, `copper`, `technicalBlue`) attach wrapped finite-difference tangent-space `normalMap`s with **`THREE.NoColorSpace`** and restrained `normalScale` (`0.18–0.36`).
- **SVG/CSS sections:** Intentionally unchanged (no unnecessary WebGL context added).
- **Status:** Implemented in source; visual normal-direction inspection in Blender & live browser screenshots pending. Production build not run.
