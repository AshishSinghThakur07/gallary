# VR-14 — Displacement Mapping & Physical Surface Depth

**Project:** RRGI EXHIBITION 2026

## Surface Classification (`DISPLACEMENT_SURFACE_REGISTRY` in `realism/vr_batch2_presets.py`)

| Surface | Mode | Height (`mm`) | Flat Contact Guard | Rationale |
|---|---|---:|---|---|
| `bridge_foundations` | `true_displacement` | `6.0` | Yes | Structural silhouette depth away from cap bearings |
| `structural_concrete` | `true_displacement` | `4.0` | Yes | Architectural relief without accidental cracks |
| `terrain_contours` | `true_displacement` | `35.0` | No | Natural bank contours beyond roadbed |
| `liquid_ripples` | `procedural_mesh_deformation` | `5.5` | No | Lightweight ripple waves for `EI-25` beaker |
| `tire_tread` | `true_displacement` | `4.5` | No | Tire profile depth for `EI-11`–`EI-17` |
| `road_asphalt` | `bump_normal_only` | `0.8` | Yes | Prevents wheel jitter on vehicle path |
| `workshop_floor` | `bump_normal_only` | `0.5` | Yes | Keeps industrial bay visually grounded |
| `machined_metals` | `bump_normal_only` | `0.25` | Yes | Fine machining relief via normal/roughness |
| `mounting_pads` | `geometry_only_flat` | `0.0` | Yes | Zero floating fixtures or robot rail shift |
| `piston_travel_walls` | `geometry_only_flat` | `0.0` | Yes | Preserves `EI-09` slider-crank bore clearance |
| `automotive_body_paint` | `geometry_only_flat` | `0.0` | Yes | Zero dents or waviness on Pearl Ivory panels |

## Real-Time Homepage Three.js Application
- `civilMaterials.ts` & `overviewMaterials.ts` apply `normalMap` + `roughnessMap` ONLY (`normalScale 0.28–0.36`) — zero vertex displacement on `CivilEngineeringScene.tsx`, ensuring the moving car's 4 tires stay flush with the bridge deck.
- `CivilEngineeringScene.tsx` water channel uses fragment-shader dual-sine ripple illusion (`WATER_FRAG`) instead of expensive vertex displacement.

## Verification
- `quality_validation.py` enforces `height_mm == 0.0` on `mounting_pads`, `piston_travel_walls`, and `automotive_body_paint`.
- Ground-contact frame inspection: `BLOCKED` (no Blender renders yet).
