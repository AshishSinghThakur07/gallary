# VR-15 — Micro Beveling & Industrial Edge Treatment

**Project:** RRGI EXHIBITION 2026

## Scale-Dependent Micro-Bevel Table (`MICRO_BEVEL_WIDTHS_M`)
Implemented in `realism/vr_batch2_presets.py` and consumed by `realism/geometry_refinement.py` (`apply_micro_bevel()` with angle-limited bevel modifiers preserving hard-surface crispness & Blender 3.6/4.x compatibility):

| Scale Class | Bevel Width (`m`) | Segments | Angle Limit | Attachment Spacing Guard |
|---|---:|---:|---:|---|
| `electronics` | `0.0006` | `2` | `32°` | Preserved (PCB/package precision) |
| `robot_housing` | `0.0050` | `3` | `30°` | Preserved (joint flange/clevis) |
| `engine` | `0.0022` | `2` | `30°` | Preserved (piston/bore clearance) |
| `automotive` | `0.0035` | `3` | `28°` | Preserved (`3.5 mm` panel gaps) |
| `architecture` | `0.0120` | `2` | `35°` | Preserved (crisp architectural edges) |
| `laboratory` | `0.0018` | `2` | `30°` | Preserved (beaker rim & bench edge) |

## Real-Time Homepage Verification
- **HP-03 Three.js:** Selective `RoundedBoxGeometry` already deployed on hero housings (`MechanicalEngineeringScene.tsx` head plate, `IndustrialRobotArm.tsx` upper arm & forearm, `CivilEngineeringScene.tsx` pile caps & scale car). Secondary/small parts retain crisp lightweight `BoxGeometry` to minimize vertex overhead on integrated GPUs.
- **EI-02 / HP-02 / HP-04–HP-07:** Architectural CSS hairline borders & crisp SVG joins left intentionally unrounded (Swiss engineering catalogue aesthetic, avoiding rounded UI-card drift).

## Verification
- **Status:** Blender bevel helper & per-scale table `IMPLEMENTED`; moving-light edge highlight validation `BLOCKED` (no Blender); HP-03 bevels `IMPLEMENTED` / `NOT TESTED` in browser capture post Batch 02.
