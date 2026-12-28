"""Camera rig hierarchy, framing conventions & motion interpolation constants."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

# Canonical non-cyclic camera rig object names (controls live strictly in 14_CONTROLS)
CAMERA_ROOT_NAME: str = "CAMERA_ROOT"
CAMERA_PATH_CONTROL_NAME: str = "CAMERA_PATH_CONTROL"
CAMERA_POSITION_NAME: str = "CAMERA_POSITION"
CAMERA_ORIENTATION_NAME: str = "CAMERA_ORIENTATION"
CAMERA_MAIN_NAME: str = "CAM_Desktop_Main"
CAMERA_MOBILE_NAME: str = "CAM_Mobile_Main"
CAMERA_LOOK_TARGET_NAME: str = "CAMERA_LOOK_TARGET"
CAMERA_FOCUS_TARGET_NAME: str = "CAMERA_FOCUS_TARGET"
CAMERA_TARGET_NAME: str = "CTRL_Camera_Target"  # Backwards compatibility for EI-03/EI-04

# Keyframe easing policy prevents Bezier overshoot and sudden whip-pans
DEFAULT_INTERPOLATION: str = "BEZIER"
DEFAULT_HANDLE_TYPE: str = "AUTO_CLAMPED"

# Clearance bounds checked by scripts/validate_camera.py
MIN_CAMERA_TO_TARGET_DIST_M: float = 0.25
MAX_FOCAL_LENGTH_DELTA_PER_CUT_MM: float = 22.0


@dataclass(frozen=True)
class CameraSpec:
    name: str
    focal_length_mm: float
    sensor_width_mm: float
    clip_start_m: float
    clip_end_m: float
    location: Tuple[float, float, float]
    target: Tuple[float, float, float]
    aspect_label: str


CAMERA_SPECS: Tuple[CameraSpec, ...] = (
    CameraSpec(
        name=CAMERA_MAIN_NAME,
        focal_length_mm=38.0,
        sensor_width_mm=36.0,
        clip_start_m=0.05,
        clip_end_m=240.0,
        location=(7.5, -8.5, 4.2),
        target=(0.0, 0.0, 1.0),
        aspect_label="16:9",
    ),
    CameraSpec(
        name=CAMERA_MOBILE_NAME,
        focal_length_mm=32.0,
        sensor_width_mm=36.0,
        clip_start_m=0.05,
        clip_end_m=240.0,
        location=(6.8, -10.8, 4.4),
        target=(0.0, 0.0, 1.1),
        aspect_label="9:16",
    ),
)
