# EI-20 — Vehicle Bridge Crossing & Institutional Approach

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & offline validators **`IMPLEMENTED`** · Combined `230–396` render preview **`BLOCKED`** (Blender/FFmpeg not installed).

## Created Modules
- `config/automotive_sequence_config.py`
- `animation/{bridge_crossing,vehicle_tracking_camera,institutional_approach,automotive_sequence_master}.py`
- `utils/{validate_vehicle_continuity,validate_bridge_clearance}.py`

## Integrated Sequence Verification (`230–396`)
- **Single Car & Transform Owner:** `automotive_sequence_master.py` orchestrates body assembly, dashboard (`0 km/h` → `v × 3.6`), headlights, `VEHICLE_PATH_CONTROL` driving, `WHEEL_*` no-slip rolling, steering, and `BODY_SUSPENSION_CONTROL` squat/dive.
- **Bridge Gate (`validate_vehicle_continuity.py`):** Confirmed vehicle remains strictly south of `BRIDGE_ENTRY (Y = 20.0)` when bridge finishes (`frame 330`), enters at `frame 338`, crosses cambered span, and brakes smoothly to `PARKING_POSITION (0.0, 50.8, 0.0)` at `frame 396`.
- **Institutional Proxy (`institutional_approach.py`):** Lightweight Warm Ivory massing anchored at `LAB_ENTRANCE` keeping RHD `+X` driver door exit zone and pedestrian route unobstructed for `EI-21`–`EI-23`.
- **Creative Pacing Note for `EI-27`:** Extending the full cinematic master from `18s` (`540` frames) toward **`22–25s`** is recommended so student exit, walking cadence, and laboratory ripple breathe comfortably; keep the website short-cut preloader separate at `7–9s`.

## Remaining Dependencies & Blockers
- **Combined preview (`230–396`, `640×360`/`960×540`):** **`BLOCKED`** — `blender` and `ffmpeg` not installed locally.
- **Driver Character:** Pending `EI-22`/`EI-23`.
- **Preservation:** Architectural View (`EI-02`), all 7 homepage animations, navigation, and `npm run build` untouched.
- **`EI-21` Readiness:** **READY** (`DEV_PROXY_Institution_Building`, `VEHICLE_STOP_POINT`, and `LAB_ENTRANCE` aligned).
