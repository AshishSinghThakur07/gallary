# VR-18 — Screen-Space Reflections & Reflection Probes

**Project:** RRGI EXHIBITION 2026

## Reflection Probe Zones (`REFLECTION_PROBE_ZONES`)
Six non-excessive zone probes anchored directly to existing `SCENE_ANCHORS` (`config/shot_config.py`):

| Probe | Anchor ID | Radius (`m`) | Resolution | Blend (`m`) |
|---|---|---:|---:|---:|
| `PROBE_MechanicalWorkstation` | `ENGINE_ASSEMBLY_CENTER` | `4.2` | `256` | `0.5` |
| `PROBE_VehicleAssembly` | `VEHICLE_CHASSIS_CENTER` | `5.5` | `512` | `0.6` |
| `PROBE_AutomotiveStudio` | `VEHICLE_EXIT` | `6.0` | `512` | `0.6` |
| `PROBE_SolarInstallation` | `SOLAR_ARRAY_CENTER` | `4.8` | `256` | `0.5` |
| `PROBE_InstitutionalEntrance` | `LAB_ENTRANCE` | `9.0` | `256` | `0.8` |
| `PROBE_LaboratoryInterior` | `LAB_WORKBENCH` | `4.0` | `512` | `0.4` |

## SSR Policy & Fallback (`SSR_POLICY`)
- **`DRAFT` / `PREVIEW`:** SSR **disabled**.
- **`FINAL_EEVEE`:** SSR **enabled** with cubemap/world-dome fallback (`pmrem_or_cubemap_probe`). Known SSR limits documented: off-screen objects vanish, reflections fade near viewport edges, occluded back-faces are absent.
- **Three.js Homepage (`HP-01`, `HP-03`, `EI-02`):** SSR **disabled** (zero expensive post-processing pass added). Uses single shared `PMREM` `<Environment frames={1}>` (`resolution 64–128`) shared across all meshes in the canvas; `LOW`/`FALLBACK` tiers reduce env intensity/resolution.

## Verification
- `quality_validation.py` verifies all 6 probe anchors exist in `SCENE_ANCHORS`.
- Screen-edge reflection stability & automotive panel continuity: `BLOCKED` (no Blender renders / `EI-11` vehicle not built yet).
