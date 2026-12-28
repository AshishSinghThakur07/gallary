# 03 — Realism Technology Audit (`40` Techniques)

- **Blender Offline Pipeline (`cinematics/engineering-journey/realism/`):** Single unified `material_library.py` (`23` specs + `21` aliases) + `vr_presets.py`, `vr_batch2_presets.py`, `vr_batch3_presets.py`, `ar_refinements_config.py`, `ar_batch02_config.py`. Zero duplicate material libraries.
- **Real-Time Browser PBR (`HP-03` `#exhibition`):** **9 / 9** material modules share only **7** globally cached `128×128` `NoColorSpace` mipmapped texture pairs (~`450 KB` GPU RAM). Selective `MeshPhysicalMaterial` clearcoat ONLY on hero satin finishes; optical `labGlass` kept clean; zero expensive screen-space transmission/SSR/volumetric ray marching/DOF/SSS spam on integrated GPUs.
- **Excluded / Guarded by Design:**
  - `mechanical_sparks`: **disabled** during normal assembly (`AR-11`).
  - `double_fresnel_multiply`: **disabled** (`VR-24`).
  - `default_camera_shake`: **disabled** (`VR-26`).
  - `mounting_pads`, `piston_travel_walls`, `automotive_body_paint`: **`0.0 mm` displacement locked** (`VR-14`).
  - `MAT_SignatureOrange` & `crankshaft_web`: **non-anisotropic** (`VR-16`).
  - `SSS`: strictly excluded from all metals, paint, concrete, rubber, glass, and electronics (`VR-20`).
- **Blocked Visual Checks:** Rendered comparisons for GI, ray tracing, volumetrics, shadows, anisotropy, glass refraction, and TAA remain **`BLOCKED`** until Blender is installed.
