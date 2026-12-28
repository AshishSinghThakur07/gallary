"""Authoritative 18 scene anchors, 10 cinematic shots, transitions & model integration contracts.

All coordinates are metric meters (Z-up, ground Z = 0, vehicle forward +Y)
aligned directly to `ENVIRONMENT_ZONES` (`ZONE_A`..`ZONE_H`) and `FULL_TIMELINE_SEGMENTS`.
Zero `bpy` imports so standalone Python checks can verify clearance and continuity offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple

Vec3 = Tuple[float, float, float]

# 18 authoritative scene anchors reused by all future EI-06..EI-26 modeling modules
SCENE_ANCHORS: Dict[str, Vec3] = {
    "PCB_CENTER": (-8.0, -3.5, 0.85),
    "ROBOT_BASE": (-2.6, -0.8, 0.0),
    "ENGINE_ASSEMBLY_CENTER": (-4.2, -1.6, 1.05),
    "VEHICLE_CHASSIS_CENTER": (0.0, 0.0, 0.65),
    "ENGINE_INSTALL_TARGET": (0.0, 1.15, 0.62),
    "SOLAR_ARRAY_CENTER": (4.6, 0.6, 1.85),
    "BATTERY_CHARGING_STATION": (3.2, 0.6, 0.72),
    "BATTERY_INSTALL_TARGET": (0.0, -0.55, 0.42),
    "VEHICLE_EXIT": (0.0, 5.2, 0.65),
    "BRIDGE_ENTRY": (0.0, 20.0, 0.40),
    "BRIDGE_MIDPOINT": (0.0, 31.0, 0.60),
    "BRIDGE_EXIT": (0.0, 42.0, 0.40),
    "INSTITUTION_APPROACH": (0.0, 47.0, 0.65),
    "VEHICLE_STOP_POINT": (0.0, 50.8, 0.65),
    "LAB_ENTRANCE": (0.0, 54.0, 1.10),
    "LAB_WORKBENCH": (0.0, 57.6, 1.02),
    "BEAKER_CENTER": (0.0, 57.6, 1.14),
    "BRANDING_TRANSITION_TARGET": (0.0, 57.6, 1.18),
}

REQUIRED_ANCHOR_NAMES: Tuple[str, ...] = tuple(SCENE_ANCHORS.keys())

INSPECTION_FRAMES: Tuple[int, ...] = (1, 39, 96, 144, 195, 240, 285, 345, 396, 465, 540)


@dataclass(frozen=True)
class CameraPose:
    location: Vec3
    target: Vec3
    focal_length_mm: float


@dataclass(frozen=True)
class ShotDefinition:
    code: str
    title: str
    marker_name: str
    start_frame: int
    end_frame: int
    start_anchor: str
    end_anchor: str
    desktop_start: CameraPose
    desktop_end: CameraPose
    mobile_start: CameraPose
    mobile_end: CameraPose
    dof_enabled: bool
    dof_fstop: float
    transition_in_kind: str  # "open" | "continuous" | "match_cut"
    transition_out_note: str
    clearance_min_z: float


SHOT_DEFINITIONS: Tuple[ShotDefinition, ...] = (
    ShotDefinition(
        code="S01",
        title="Electronic Activation",
        marker_name="S01_ELECTRONICS",
        start_frame=1,
        end_frame=39,
        start_anchor="PCB_CENTER",
        end_anchor="ROBOT_BASE",
        desktop_start=CameraPose((-7.55, -3.98, 1.24), (-8.00, -3.50, 0.85), 72.0),
        desktop_end=CameraPose((-6.40, -3.20, 1.65), (-5.20, -2.10, 0.88), 58.0),
        mobile_start=CameraPose((-7.48, -4.12, 1.32), (-8.00, -3.50, 0.85), 65.0),
        mobile_end=CameraPose((-6.20, -3.45, 1.80), (-5.20, -2.10, 0.88), 52.0),
        dof_enabled=True,
        dof_fstop=4.0,
        transition_in_kind="open",
        transition_out_note="Electrical trace -> Robotic control cable",
        clearance_min_z=0.35,
    ),
    ShotDefinition(
        code="S02",
        title="Mechanical Engine",
        marker_name="S02_ENGINE",
        start_frame=40,
        end_frame=96,
        start_anchor="ENGINE_ASSEMBLY_CENTER",
        end_anchor="ENGINE_INSTALL_TARGET",
        desktop_start=CameraPose((-5.60, -3.10, 1.95), (-4.20, -1.60, 1.05), 55.0),
        desktop_end=CameraPose((-2.60, -2.40, 2.05), (-2.10, -0.45, 0.90), 50.0),
        mobile_start=CameraPose((-5.85, -3.55, 2.15), (-4.20, -1.60, 1.05), 48.0),
        mobile_end=CameraPose((-2.75, -2.95, 2.30), (-2.10, -0.45, 0.90), 44.0),
        dof_enabled=True,
        dof_fstop=5.6,
        transition_in_kind="match_cut",
        transition_out_note="Robotic gripper holding engine -> Vehicle chassis",
        clearance_min_z=0.35,
    ),
    ShotDefinition(
        code="S03",
        title="Automobile Assembly",
        marker_name="S03_VEHICLE",
        start_frame=97,
        end_frame=144,
        start_anchor="VEHICLE_CHASSIS_CENTER",
        end_anchor="BATTERY_INSTALL_TARGET",
        desktop_start=CameraPose((-4.60, -4.40, 2.45), (0.00, 0.35, 0.72), 40.0),
        desktop_end=CameraPose((3.80, -3.55, 2.05), (0.65, 0.05, 0.62), 42.0),
        mobile_start=CameraPose((-5.40, -5.60, 2.95), (0.00, 0.35, 0.72), 36.0),
        mobile_end=CameraPose((4.50, -4.60, 2.55), (0.65, 0.05, 0.62), 38.0),
        dof_enabled=False,
        dof_fstop=8.0,
        transition_in_kind="continuous",
        transition_out_note="Battery compartment connector -> Solar charging cable",
        clearance_min_z=0.40,
    ),
    ShotDefinition(
        code="S04",
        title="Solar Energy & Charging",
        marker_name="S04_SOLAR_BATTERY",
        start_frame=145,
        end_frame=195,
        start_anchor="SOLAR_ARRAY_CENTER",
        end_anchor="BATTERY_CHARGING_STATION",
        desktop_start=CameraPose((7.90, -2.90, 3.10), (4.20, 0.60, 1.35), 36.0),
        desktop_end=CameraPose((5.65, -2.10, 1.85), (3.20, 0.60, 0.78), 44.0),
        mobile_start=CameraPose((9.10, -4.20, 3.60), (4.20, 0.60, 1.35), 32.0),
        mobile_end=CameraPose((6.20, -2.95, 2.15), (3.20, 0.60, 0.78), 38.0),
        dof_enabled=True,
        dof_fstop=6.3,
        transition_in_kind="continuous",
        transition_out_note="Charged battery indicator -> Approaching robotic gripper",
        clearance_min_z=0.40,
    ),
    ShotDefinition(
        code="S05",
        title="Robotic Battery Transfer",
        marker_name="S05_ROBOT_INSTALL",
        start_frame=196,
        end_frame=240,
        start_anchor="BATTERY_CHARGING_STATION",
        end_anchor="BATTERY_INSTALL_TARGET",
        desktop_start=CameraPose((2.40, -5.10, 2.70), (1.40, 0.05, 0.72), 40.0),
        desktop_end=CameraPose((1.65, -4.85, 2.55), (0.35, -0.35, 0.62), 42.0),
        mobile_start=CameraPose((2.85, -6.20, 3.25), (1.40, 0.05, 0.72), 34.0),
        mobile_end=CameraPose((2.10, -5.95, 3.05), (0.35, -0.35, 0.62), 36.0),
        dof_enabled=False,
        dof_fstop=8.0,
        transition_in_kind="continuous",
        transition_out_note="Electrical pulse from battery -> Vehicle dashboard",
        clearance_min_z=0.50,
    ),
    ShotDefinition(
        code="S06",
        title="Vehicle Activation",
        marker_name="S06_ACTIVATION",
        start_frame=241,
        end_frame=285,
        start_anchor="VEHICLE_CHASSIS_CENTER",
        end_anchor="VEHICLE_EXIT",
        desktop_start=CameraPose((2.10, 2.85, 1.55), (0.00, 0.60, 0.85), 44.0),
        desktop_end=CameraPose((5.20, 9.60, 2.15), (0.00, 4.60, 0.75), 34.0),
        mobile_start=CameraPose((2.40, 3.20, 1.75), (0.00, 0.60, 0.85), 38.0),
        mobile_end=CameraPose((5.90, 11.40, 2.70), (0.00, 4.60, 0.75), 30.0),
        dof_enabled=False,
        dof_fstop=8.0,
        transition_in_kind="match_cut",
        transition_out_note="Moving vehicle wheel -> Roadway ahead",
        clearance_min_z=0.45,
    ),
    ShotDefinition(
        code="S07",
        title="Civil Engineering Bridge",
        marker_name="S07_BRIDGE",
        start_frame=286,
        end_frame=345,
        start_anchor="BRIDGE_ENTRY",
        end_anchor="BRIDGE_EXIT",
        desktop_start=CameraPose((12.50, 17.50, 6.20), (0.00, 30.00, 1.50), 28.0),
        desktop_end=CameraPose((11.80, 44.50, 5.40), (0.00, 38.00, 1.10), 30.0),
        mobile_start=CameraPose((15.50, 16.00, 7.60), (0.00, 30.00, 1.50), 24.0),
        mobile_end=CameraPose((14.80, 46.50, 6.80), (0.00, 38.00, 1.10), 26.0),
        dof_enabled=False,
        dof_fstop=11.0,
        transition_in_kind="continuous",
        transition_out_note="Bridge exit deck -> Institutional approach road",
        clearance_min_z=1.00,
    ),
    ShotDefinition(
        code="S08",
        title="Institutional Arrival",
        marker_name="S08_BUILDING",
        start_frame=346,
        end_frame=396,
        start_anchor="INSTITUTION_APPROACH",
        end_anchor="VEHICLE_STOP_POINT",
        desktop_start=CameraPose((11.00, 45.00, 4.40), (0.00, 53.50, 2.20), 30.0),
        desktop_end=CameraPose((4.60, 48.80, 1.95), (0.00, 51.40, 1.15), 38.0),
        mobile_start=CameraPose((13.20, 43.20, 5.20), (0.00, 53.50, 2.20), 26.0),
        mobile_end=CameraPose((5.60, 47.40, 2.35), (0.00, 51.40, 1.15), 32.0),
        dof_enabled=False,
        dof_fstop=8.0,
        transition_in_kind="continuous",
        transition_out_note="Car door opens -> Student walks toward doorway",
        clearance_min_z=0.50,
    ),
    ShotDefinition(
        code="S09",
        title="Student & Laboratory",
        marker_name="S09_LAB_BEAKER",
        start_frame=397,
        end_frame=465,
        start_anchor="LAB_ENTRANCE",
        end_anchor="BEAKER_CENTER",
        desktop_start=CameraPose((2.40, 53.10, 1.75), (0.00, 56.80, 1.25), 50.0),
        desktop_end=CameraPose((0.46, 57.10, 1.38), (0.00, 57.60, 1.14), 68.0),
        mobile_start=CameraPose((2.90, 52.50, 1.90), (0.00, 56.80, 1.25), 44.0),
        mobile_end=CameraPose((0.56, 56.98, 1.44), (0.00, 57.60, 1.14), 60.0),
        dof_enabled=True,
        dof_fstop=4.0,
        transition_in_kind="match_cut",
        transition_out_note="Droplet hits beaker -> Circular liquid ripple expands",
        clearance_min_z=0.45,
    ),
    ShotDefinition(
        code="S10",
        title="Science to Branding Reveal",
        marker_name="S10_BRANDING",
        start_frame=466,
        end_frame=540,
        start_anchor="BEAKER_CENTER",
        end_anchor="BRANDING_TRANSITION_TARGET",
        desktop_start=CameraPose((0.18, 57.32, 1.42), (0.00, 57.60, 1.16), 75.0),
        desktop_end=CameraPose((0.00, 57.60, 1.92), (0.00, 57.60, 1.14), 75.0),
        mobile_start=CameraPose((0.20, 57.28, 1.48), (0.00, 57.60, 1.16), 65.0),
        mobile_end=CameraPose((0.00, 57.60, 2.08), (0.00, 57.60, 1.14), 65.0),
        dof_enabled=True,
        dof_fstop=5.6,
        transition_in_kind="continuous",
        transition_out_note="Expanding ripple -> Warm Ivory branding reveal (EI-26)",
        clearance_min_z=0.45,
    ),
)

# Proxy bounding boxes used by EI-05 clearance check & render_camera_preview.py
@dataclass(frozen=True)
class ProxyVolume:
    name: str
    anchor: str
    dimensions_xyz: Tuple[float, float, float]
    material_id: str
    active_frames: Tuple[int, int]
    attachment_notes: str


PROXY_VOLUMES: Tuple[ProxyVolume, ...] = (
    ProxyVolume("PROXY_PCB", "PCB_CENTER", (0.28, 0.20, 0.04), "MAT_CircuitBoard", (1, 96), "Control cable -> ROBOT_BASE"),
    ProxyVolume("PROXY_ROBOT", "ROBOT_BASE", (1.20, 1.00, 2.10), "MAT_SignatureOrange", (1, 240), "Gripper -> engine & battery"),
    ProxyVolume("PROXY_ENGINE", "ENGINE_ASSEMBLY_CENTER", (0.62, 0.48, 0.56), "MAT_MachinedMetal", (40, 144), "Mounts to ENGINE_INSTALL_TARGET"),
    ProxyVolume("PROXY_VEHICLE", "VEHICLE_CHASSIS_CENTER", (1.82, 4.10, 1.46), "MAT_AutomotivePaint", (97, 396), "Single car moving along +Y"),
    ProxyVolume("PROXY_SOLAR", "SOLAR_ARRAY_CENTER", (2.40, 3.60, 2.20), "MAT_SolarCell", (145, 240), "Cable -> BATTERY_CHARGING_STATION"),
    ProxyVolume("PROXY_BATTERY", "BATTERY_CHARGING_STATION", (0.68, 0.92, 0.24), "MAT_BatteryHousing", (145, 240), "Transferred to BATTERY_INSTALL_TARGET"),
    ProxyVolume("PROXY_BRIDGE", "BRIDGE_MIDPOINT", (6.40, 22.00, 6.80), "MAT_Concrete", (286, 360), "Connects ZONE_E to ZONE_G"),
    ProxyVolume("PROXY_BUILDING", "LAB_ENTRANCE", (20.00, 14.00, 8.80), "MAT_ArchitecturalIvory", (346, 465), "Doorway frames S08->S09 transition"),
    ProxyVolume("PROXY_STUDENT", "VEHICLE_STOP_POINT", (0.46, 0.30, 1.72), "MAT_IndustrialNavy", (370, 440), "Door exit -> LAB_ENTRANCE"),
    ProxyVolume("PROXY_LAB_BENCH", "LAB_WORKBENCH", (2.60, 1.00, 0.92), "MAT_ArchitecturalIvory", (397, 540), "Supports BEAKER_CENTER"),
    ProxyVolume("PROXY_BEAKER", "BEAKER_CENTER", (0.14, 0.14, 0.20), "MAT_LaboratoryGlass", (397, 540), "Top surface -> BRANDING_TRANSITION_TARGET"),
)

# Formal integration contract required of every future modeling prompt (EI-06..EI-26)
MODEL_CONTRACT_FIELDS: Tuple[str, ...] = (
    "root_object_name",
    "primary_anchor_id",
    "focus_target_name",
    "bounding_dimensions_xyz_m",
    "mechanical_animation_range",
    "visibility_interval",
    "attachment_points",
)
