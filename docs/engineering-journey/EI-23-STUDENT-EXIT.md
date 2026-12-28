# EI-23 — Vehicle Parking, Student Exit & Laboratory Approach

**Project:** RRGI EXHIBITION 2026  
**Status:** Source choreography & offline contact checks **`IMPLEMENTED`** · Preview **`BLOCKED`**.

## Created Modules
- `animation/{student_driving,vehicle_parking,seatbelt_interaction,door_interaction,vehicle_exit,campus_walking,laboratory_approach}.py`
- `utils/character_contact_validation.py`

## Verified Physical Ordering & Clearances
- Vehicle stops **strictly before** seatbelt release & door opening (`deceleration_stop 395–425` → `seatbelt_and_door_open 425–447`).
- RHD `+X` driver exit (`1.35, 50.75, 0.0`) clears vehicle side edge (`0.91 m`) by **`+0.44 m`**.
- `DOOR_FR_HINGE` opens rigidly (`0 → -1.12 rad`) and closes after student exits (`480–504`).
- Transform handoff transitions `STUDENT_CHARACTER_ROOT` from `DRIVER_ANCHOR` to world-space walking (`498–550`, `0.72 m/s` stride-coupled) followed by doorway match-cut PPE reveal (`545–567`).

## Readiness
- **`EI-24` Readiness:** **READY**.
