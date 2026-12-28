# VR-11 — High-Poly Mesh & Geometry Refinement

**Project:** RRGI EXHIBITION 2026  
**Scope:** Engineering Journey preloader (`cinematics/engineering-journey/`), seven homepage animations (`HP-01`–`HP-07`), and embedded Architectural View (`EI-02`).

## Verified Renderer & Geometry Audit
- **Blender Preloader (`cinematics/engineering-journey/`):** Procedural hard-surface modules for electronics (`EI-06`), 6-DOF industrial robot on linear rail (`EI-07`), and inline-4 cutaway engine (`EI-08`/`EI-09`). `blender` is **not installed** locally, so mesh normals/subdivision output cannot be rendered or visually inspected yet (`BLOCKED`).
- **HP-03 `#exhibition` (Three.js/R3F):**
  - `MechanicalEngineeringScene.tsx`: `pistonBodyGeom` (`24` radial segs), `ringGeom` (`8×28`), `linerGeom` (`28`), `RoundedBoxGeometry` (`2` segs, `0.02` radius) for head plate, procedural involute spur gears (`18T:24T`).
  - `IndustrialRobotArm.tsx`: `RoundedBoxGeometry` (`3` segs) on upper arm (`0.028`) and forearm (`0.024`), turret/collar cylinders (`16–28` segs), `torusGeometry` (`8×36`), `CatmullRomCurve3` + `TubeGeometry` (`18×8`) umbilical conduit.
  - `CivilEngineeringScene.tsx`: `ExtrudeGeometry` geological bank cutaways, `RoundedBoxGeometry` pile caps (`2` segs) & scale vehicle body/cabin, instanced trees/boulders/piles.
- **HP-01 `#home` (`ResonanceFieldScene.tsx`):** `24×24` instanced rods (`14` segs background, `20` segs framed) — intentionally low-poly for crisp 60 Hz instanced GPU performance.
- **EI-02 Architectural View (`#about`):** Preserved `exhibition-entrance/` R3F geometry + `SVGExhibitionScene` fallback (untouched).
- **HP-02 / HP-04–HP-07:** DOM/CSS/SVG — no Three.js added.

## Implemented Standards (`realism/vr_batch2_presets.py`)
- **`LOD_PROFILES`:**
  - `LOD_HIGH`: `48–96` cylinder segs, `3` bevel segs, subsurf `2` render / `1` viewport (robot arm, gripper, engine block, pistons, crankshaft, flywheel, processor, vehicle exterior, lab glassware).
  - `LOD_MEDIUM`: `24–48` segs, `2` bevel segs, subsurf `1` / `0` (battery enclosure, solar frame, wheels, bridge cables, lab bench).
  - `LOD_LOW`: `12–24` segs, `1` bevel seg, zero subsurf (background props, fasteners, foliage, constrained WebGL).
- **`AUTOMOTIVE_GEOMETRY_PRESETS` (prepared for `EI-11`–`EI-17`, no substitute vehicle created):** `3.5 mm` panel gaps, `4.0 mm` headlight lens thickness, `45 mm` door frame thickness, `2.5 mm` glass edge bevel, `42 mm` wheel-arch clearance, `48` tire sidewall / wheel rim radial segs, smooth body curvature, rounded glass boundaries, interior silhouette.

## Verification & Remaining Items
- Existing kinematic dimensions from `EI-09` (`max_rod_length_error_m = 2.78e-17`) and `EI-07` rail IK poses remain untouched.
- **Status:** Preloader `IMPLEMENTED` (config) / `BLOCKED` (no Blender render); HP-03 real-time geometry `IMPLEMENTED`; Automotive presets `PREPARED FOR FUTURE MODULE`; Visual close-up audit `NOT TESTED`.
