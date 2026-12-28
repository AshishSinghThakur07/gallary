# VR-01 — Advanced Procedural Noise & Surface Imperfections

- **Preloader (Blender):** Implemented 3-tier Object-space procedural noise (`macro 2.5–6`, `medium 14–32`, `micro 64–120`) in `cinematics/engineering-journey/realism/procedural_surfaces.py` and `surface_imperfections.py` (circular lathe rings for pistons, stretched brushed grain for aluminum/steel, isotropic grain for cast block/concrete). Zero texture swimming (`TexCoord.Object`).
- **7 Homepage Animations (Real-time Three.js `#exhibition`):** Created `src/components/engineering-illustrations/shared/proceduralTextures.ts` baking deterministic seeded `128×128` tileable value-noise height fields (`brushed`, `cast`, `micro`) once globally into cached `CanvasTexture`s (zero per-fragment noise cost).
- **Other homepage sections:** Left clean (`#home` Resonance Field rods are minimalist matte architectural rods; `#about`/`#projects`/`#innovators`/`#programme`/`#gallery` are editorial DOM/SVG/CSS — no artificial grunge added).
- **Status:** Real-time WebGL texture pipeline implemented; Blender renders **NOT VERIFIED** (Blender not installed). Production build not run.
