# EI-12 — Robotic Engine Installation & Hybrid Electric Drivetrain

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline checks **`IMPLEMENTED`** · Blender preview **`BLOCKED`**.

## Created Modules
- `config/drivetrain_config.py`
- `modules/vehicle/{engine_bay,engine_mounts,motor_housing,electric_motor,electrical_connections,hybrid_drivetrain}.py`
- `animation/{engine_installation,hybrid_assembly}.py`

## Integration & Continuity
- **Zero Duplicate Engine:** Reuses exact `EI-08` `ENGINE_ROOT` dimensions `(0.48, 0.58, 0.52) m` — zero silent resizing.
- **Ownership Handoff (`animation/engine_installation.py`):** Uses `setup_object_transfer()` (`CHILD_OF` with `CONSTANT` influence keys) transitioning `ENGINE_ROOT` from `ENGINE_HANDOFF_WORLD_LOC (0.0, 1.15, 1.05)` down into `ENGINE_BAY_CENTER_LOCAL (0.0, 1.15, 0.62)`, releasing robot at `frame 134` to `VEHICLE_ROOT`.
- **Hybrid Powertrain Architecture:** Inline-4 engine → `VEH_PowerSplit_Transaxle` → finned cylindrical electric traction motor (housing + copper stator + rotor) → `VEH_PowerControlUnit` → organized orange HV harness (`HV_CABLE_WAYPOINTS`) terminating cleanly at the front edge of the unoccupied `BATTERY_BAY` (motivating `EI-13`/`EI-14`).
- **Timeline (`105–150`):** engine approach (`105–123`) → seat (`118–134`) → motor/drivetrain reveal (`125–140`) → electrical camera transition (`135–150`).

## Limitations & Readiness
- Illustrative plug-in hybrid layout only (not commercial CAD). No battery or body shell installed yet.
- Preview rendering: **`BLOCKED`** (Blender unavailable).
- **`EI-13` Readiness:** **READY**.
