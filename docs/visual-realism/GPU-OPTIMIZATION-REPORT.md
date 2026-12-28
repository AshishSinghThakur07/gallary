# GPU Optimization Report (`AR-15`)

**Development Hardware Reference:** ASUS Vivobook 16 (`i5-13420H` / `15.6 GB RAM` / **`Intel(R) UHD Graphics`**)  
**Mobile Hardware Reference:** Entry/mid-range Android (`POCO C75` class)

## Implemented Architecture Decisions
1. **Strict Offline vs Real-Time Split:** Expensive Blender physics, volumetric light streams, DOF, SSR, anisotropy, and high-poly hero meshes stay offline inside `cinematics/engineering-journey/` and deliver pre-rendered HTML5 MP4s via `EngineeringJourneyPreloader.tsx` — zero full cinematic 3D simulation runs inside visitor browsers.
2. **Texture Reuse & Memory (`HP-03`):** All **9 / 9** real-time material modules (`SharedMaterials`, `overview`, `mechanical`, `robotics`, `civil`, `energy`, `computing`, `electronics`, `biotech`) share only **7** globally cached `128×128` `NoColorSpace` mipmapped texture pairs (~`450 KB` GPU RAM), preventing duplicate allocations and shader churn.
3. **Adaptive Quality & DPR (`qualityConfig.ts`):** `HIGH [1, 1.5]` · `BALANCED [1, 1.25]` · `LOW [0.75, 1.0]` · `FALLBACK` (SVG/static zero-WebGL).
4. **Code-Splitting (`dist/assets/` verified in `task-4667`):** `50` files (`2.91 MB` total; `2.05 MB` total JS across lazy chunks; entry `index-BhqeldXv.js` `685.45 kB` / `214.45 kB` gzip; `FullFilmDialog` cleanly isolated at `3.41 kB` / `1.36 kB` gzip). Three.js (`react-three-fiber` `928.59 kB` / `244.66 kB` gzip) never loads on initial static branding fallback.
5. **KTX2 / Basis Compression:** Not added — unnecessary extra decoder overhead while `HP-03` uses procedural `128×128` `CanvasTexture` maps (`~450 KB` total).
