"""Pure-Python offline validator for Batch 03 (EI-11 through EI-15, zero `bpy`).

Verifies proportions, ground contact, bay clearances, zero silent engine resize,
hinge clearance, charging disconnect order, non-overlapping ownership ledgers,
and EI-07 robot pose references.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Dict, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config.battery_config import (
    BATTERY_HANDOFF_CONTRACT,
    BATTERY_INSTALL_WORLD,
    BATTERY_PACK_SIZE_XYZ,
    BATTERY_PICKUP_WORLD,
    CHARGE_STATES,
)
from config.battery_transfer_config import (
    ACTIVATION_PULSE_WAYPOINTS,
    BATTERY_OWNERSHIP_LEDGER,
    BATTERY_POSE_SEQUENCE,
    BATTERY_TRANSFER_CONTRACT,
)
from config.drivetrain_config import (
    ENGINE_BOUNDS_XYZ,
    ENGINE_INSTALL_FINAL_WORLD,
    ENGINE_INSTALL_START_WORLD,
    HV_CABLE_WAYPOINTS,
)
from config.engine_config import ENGINE_CONTRACT
from config.mechanical_sequence_config import ENGINE_HANDOFF_WORLD_LOC
from config.robotics_config import ROBOT_POSES
from config.shot_config import PROXY_VOLUMES, SCENE_ANCHORS
from config.solar_config import CHARGING_STATION_ORIGIN, ENERGY_PATH_WAYPOINTS, PANEL_SPEC
from config.vehicle_config import (
    AXLE_Z,
    BATTERY_BAY_CENTER_LOCAL,
    BATTERY_BAY_CLEARANCE_XYZ,
    BRAKE_SPEC,
    ENGINE_BAY_CENTER_LOCAL,
    ENGINE_BAY_CLEARANCE_XYZ,
    FRONT_AXLE_Y,
    REAR_AXLE_Y,
    TIRE_RADIUS_M,
    VEHICLE_HEIGHT_M,
    VEHICLE_HIERARCHY_NAMES,
    VEHICLE_LENGTH_M,
    VEHICLE_WIDTH_M,
    WHEEL_HALF_TRACK_X,
    WHEEL_MOUNTS,
    WHEELBASE_M,
)


def validate_batch03() -> Dict[str, object]:
    errors: List[str] = []

    # 1. EI-11 Vehicle Chassis & Wheels vs EI-05 PROXY_VEHICLE
    pv = next(p for p in PROXY_VOLUMES if p.name == "PROXY_VEHICLE")
    if (VEHICLE_WIDTH_M, VEHICLE_LENGTH_M, VEHICLE_HEIGHT_M) != pv.dimensions_xyz:
        errors.append("EI-11 vehicle dimensions diverge from EI-05 PROXY_VEHICLE.")
    if abs(AXLE_Z - TIRE_RADIUS_M) > 1e-6:
        errors.append("EI-11 tire-ground gap is nonzero.")
    if abs((FRONT_AXLE_Y - REAR_AXLE_Y) - WHEELBASE_M) > 1e-6:
        errors.append("EI-11 wheelbase mismatch.")
    if BRAKE_SPEC["caliper_rotates_with_wheel"] or not BRAKE_SPEC["disc_rotates_with_wheel"]:
        errors.append("EI-11 brake caliper must stay stationary while disc rotates.")
    if len(WHEEL_MOUNTS) != 4:
        errors.append("EI-11 expected exactly 4 wheel mounts.")
    for wm in WHEEL_MOUNTS:
        if abs(abs(wm.local_pos[0]) - WHEEL_HALF_TRACK_X) > 1e-6:
            errors.append(f"EI-11 wheel {wm.name} half-track mismatch.")

    # Check engine & battery bay clearances (strict non-resize fit)
    for axis, (eng_d, bay_d) in enumerate(zip(ENGINE_BOUNDS_XYZ, ENGINE_BAY_CLEARANCE_XYZ)):
        if eng_d >= bay_d:
            errors.append(f"EI-11/EI-12 engine axis {axis} ({eng_d}) does not clear bay ({bay_d}).")
    for axis, (bat_d, bay_d) in enumerate(zip(BATTERY_PACK_SIZE_XYZ, BATTERY_BAY_CLEARANCE_XYZ)):
        if bat_d >= bay_d:
            errors.append(f"EI-11/EI-14 battery axis {axis} ({bat_d}) does not clear bay ({bay_d}).")

    # 2. EI-12 Engine Installation Continuity
    if ENGINE_BOUNDS_XYZ != tuple(ENGINE_CONTRACT["bounding_dimensions_xyz_m"]):
        errors.append("EI-12 silently resized ENGINE_CONTRACT.")
    if ENGINE_INSTALL_START_WORLD != ENGINE_HANDOFF_WORLD_LOC:
        errors.append("EI-12 engine install start does not match EI-10 handoff.")
    if ENGINE_INSTALL_FINAL_WORLD != ENGINE_BAY_CENTER_LOCAL:
        errors.append("EI-12 engine final location does not match EI-11 bay center.")
    if HV_CABLE_WAYPOINTS[-1][1] < BATTERY_BAY_CENTER_LOCAL[1]:
        errors.append("EI-12 HV cable does not reach front edge of battery bay.")

    # 3. EI-13 Solar Array
    if PANEL_SPEC["hinge_clearance_m"] <= 0.0:
        errors.append("EI-13 solar hinges need positive clearance.")
    if PANEL_SPEC["wing_folded_angle_rad"] <= PANEL_SPEC["wing_deployed_angle_rad"]:
        errors.append("EI-13 folded angle must exceed deployed angle.")
    if ENERGY_PATH_WAYPOINTS[-1] != CHARGING_STATION_ORIGIN:
        errors.append("EI-13 energy conduit must terminate at BATTERY_CHARGING_STATION.")

    # 4. EI-14 Battery Pack
    pb = next(p for p in PROXY_VOLUMES if p.name == "PROXY_BATTERY")
    if BATTERY_PACK_SIZE_XYZ != pb.dimensions_xyz:
        errors.append("EI-14 battery pack diverges from EI-05 PROXY_BATTERY.")
    if BATTERY_PICKUP_WORLD != SCENE_ANCHORS["BATTERY_CHARGING_STATION"]:
        errors.append("EI-14 pickup anchor mismatch.")
    if BATTERY_INSTALL_WORLD != BATTERY_BAY_CENTER_LOCAL:
        errors.append("EI-14 install target mismatch.")
    if int(BATTERY_HANDOFF_CONTRACT["disconnect_complete_frame"]) >= int(BATTERY_HANDOFF_CONTRACT["pickup_allowed_from_frame"]):
        errors.append("EI-14 charging connector must disconnect strictly before pickup.")
    if len(CHARGE_STATES) != 6:
        errors.append("EI-14 expected 6 local charge states.")

    # 5. EI-15 Robotic Battery Transfer & Single-Owner Ledger
    for i in range(len(BATTERY_OWNERSHIP_LEDGER) - 1):
        _, _, end_a = BATTERY_OWNERSHIP_LEDGER[i]
        _, start_b, _ = BATTERY_OWNERSHIP_LEDGER[i + 1]
        if start_b != end_a + 1:
            errors.append(f"EI-15 ownership gap/overlap between ledger rows {i} and {i + 1}.")
    for pose_name in BATTERY_POSE_SEQUENCE:
        if pose_name not in ROBOT_POSES:
            errors.append(f"EI-15 references unknown EI-07 robot pose {pose_name}.")
    if not (int(BATTERY_TRANSFER_CONTRACT["disconnect_frame"]) < int(BATTERY_TRANSFER_CONTRACT["grip_frame"]) < int(BATTERY_TRANSFER_CONTRACT["release_frame"])):
        errors.append("EI-15 invalid disconnect -> grip -> release ordering.")
    if abs(ACTIVATION_PULSE_WAYPOINTS[0][1] - (BATTERY_BAY_CENTER_LOCAL[1] + 0.44)) > 1e-4:
        errors.append("EI-15 activation pulse must start at installed battery bay.")

    return {
        "ok": len(errors) == 0,
        "vehicle_dims_xyz_m": [VEHICLE_WIDTH_M, VEHICLE_LENGTH_M, VEHICLE_HEIGHT_M],
        "wheelbase_m": WHEELBASE_M,
        "tire_ground_gap_m": round(AXLE_Z - TIRE_RADIUS_M, 6),
        "hierarchy_nodes_count": len(VEHICLE_HIERARCHY_NAMES),
        "engine_clearance_margin_xyz_m": [round(b - e, 3) for e, b in zip(ENGINE_BOUNDS_XYZ, ENGINE_BAY_CLEARANCE_XYZ)],
        "battery_clearance_margin_xyz_m": [round(b - e, 3) for e, b in zip(BATTERY_PACK_SIZE_XYZ, BATTERY_BAY_CLEARANCE_XYZ)],
        "solar_hinge_clearance_m": PANEL_SPEC["hinge_clearance_m"],
        "battery_ownership_spans": len(BATTERY_OWNERSHIP_LEDGER),
        "robot_poses_reused": len(BATTERY_POSE_SEQUENCE),
        "errors": errors,
    }


if __name__ == "__main__":
    result = validate_batch03()
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["ok"] else 1)
