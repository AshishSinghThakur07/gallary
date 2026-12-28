# EI-17 — Automotive Driving, Suspension & Vehicle Dynamics

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline numeric validation **`IMPLEMENTED`** · Driving preview **`BLOCKED`**.

## Created Modules
- `modules/vehicle/{vehicle_rig,wheel_rig,steering_rig,suspension_rig}.py`
- `utils/{vehicle_path_utils,vehicle_motion_validation}.py`
- `animation/{vehicle_motion,wheel_rotation,steering_animation,suspension_response,dashboard_speed}.py`

## Verified Numerical Dynamics (`vehicle_motion_validation.py`)
- Exact C1-smooth trajectory along `+Y`: stationary `275–285` → departs → `Y = 16.0 m` at `frame 330` → **`BRIDGE_ENTRY Y = 20.0 m` at `frame 338`** → **`Y = 50.8 m` stop at `frame 396`**.
- **Exact No-Slip Wheel Rolling:** `theta = s / r` (`TIRE_RADIUS_M = 0.33 m`, negative X rotation for `+Y` roll), zero sliding, zero spin before departure or after stopping.
- **Isolated Body Suspension:** `BODY_SUSPENSION_CONTROL` receives clamped accel squat / brake dive pitch (`±0.022 rad`) keeping tires flush with ground (`Z = evaluate_ground_z_m(y)`).
- **Dashboard Coupling:** `dashboard_speed_kmh = velocity_m_s * 3.6`.

## Remaining Dependencies & Readiness
- Driver visibility remains dependent on `EI-22`/`EI-23` student character.
- Driving preview: **`BLOCKED`** (Blender unavailable).
- **`EI-18` Readiness:** **READY**.
