# EI-11 — Premium Hybrid Vehicle Chassis, Suspension & Wheels

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline numeric checks **`IMPLEMENTED`** · Blender render preview **`BLOCKED`** (Blender not installed locally).

## Vehicle Design Decisions (`config/vehicle_config.py`)
- **Concept:** Original compact plug-in hybrid crossover (no manufacturer logos or replicas), Warm Ivory exterior (`EI-16`), Deep Navy lower structure, restrained Signature Orange coil springs / sill accents / stationary brake calipers.
- **Exact Metric Match to `EI-05` `PROXY_VEHICLE`:** `1.82 m` wide × `4.10 m` long × `1.46 m` tall, wheelbase `2.68 m`, track `1.56 m`, tire radius `0.33 m` (`axle Z = 0.33 m` → **`0.0 mm` tire-ground gap**), ground clearance `0.19 m`.
- **Hierarchy (`VEHICLE_HIERARCHY_NAMES` — 16 nodes):** `VEHICLE_ROOT`, `BODY_ROOT` (empty until `EI-16`), `CHASSIS_ROOT`, `ENGINE_BAY`, `BATTERY_BAY`, `FRONT_SUSPENSION`, `REAR_SUSPENSION`, `WHEEL_FL/FR/RL/RR`, `MOTOR_ANCHOR`, `ENGINE_ANCHOR`, `BATTERY_ANCHOR`, `DRIVER_ANCHOR`, `CAMERA_TARGETS`.

## Created Modules
- `config/vehicle_config.py`
- `modules/vehicle/{__init__,vehicle_root,vehicle_anchors,chassis_structure,suspension,axle_system,wheel_hub,brake_system,tire_geometry,wheel_rim,chassis}.py`
- `animation/{chassis_assembly,wheel_assembly}.py`

## Mechanical & Realism Highlights
- **Tire & Rim:** Shared `48`-segment grooved rubber profile (`tire_geometry.py`) + 5-spoke brushed alloy rim (`wheel_rim.py`) + 5-bolt hub (`wheel_hub.py`).
- **Brakes:** Rotating disc parented to `WHEEL_*`; **stationary** caliper parented strictly to knuckle (`caliper_rotates_with_wheel = False`).
- **Suspension:** Control arms, dampers, front tie rods, and real 3D helical coil springs (`6` coils, Signature Orange).
- **Clearances Verified (`validate_batch03.py`):** Engine bay margin `(+0.26, +0.24, +0.12) m` vs `EI-08`; Battery bay margin `(+0.14, +0.14, +0.06) m` vs `EI-14`.
- **Assembly Timeline (`90–144`):** foundation (`90–105`) → crossmembers/axles (`100–114`) → suspension (`104–118`) → hubs/brakes (`108–122`) → wheels (`114–130`) → hold (`130–144`).

## Applied Realism Standards & Limitations
- Reuses `realism/material_library.py` (`MAT_DarkSteel`, `MAT_BrushedAluminum`, `MAT_MachinedMetal`, `MAT_BlackRubber`, `MAT_SignatureOrange`) & `apply_micro_bevel()`.
- No exterior body shell (`EI-16`), engine install (`EI-12`), or battery install (`EI-15`) added prematurely.
- **Preview Result:** **`BLOCKED`** — `blender` not installed.
- **`EI-12` Readiness:** **READY** (`ENGINE_BAY` / `ENGINE_ANCHOR` / `MOTOR_ANCHOR` verified).
