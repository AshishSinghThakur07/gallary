"""Authoritative timeline configuration for full 18s cinematic & 8s short website cut.

All timings are provisional and may be refined in EI-27 for physical readability.
Zero `bpy` imports so standalone Python checks can run offline.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

FPS: int = 30
FRAME_START: int = 1
FRAME_END: int = 540
FULL_DURATION_SEC: float = FRAME_END / FPS  # 18.0 seconds


@dataclass(frozen=True)
class SceneSegment:
    """Contiguous frame range representing one storytelling scene."""

    code: str
    title: str
    discipline: str
    frame_start: int
    frame_end: int
    marker_name: str

    @property
    def frame_count(self) -> int:
        return self.frame_end - self.frame_start + 1

    @property
    def duration_sec(self) -> float:
        return self.frame_count / FPS


# Full 18.0s (540 frames @ 30 FPS) provisional schedule
FULL_TIMELINE_SEGMENTS: Tuple[SceneSegment, ...] = (
    SceneSegment("S01", "The First Signal", "Electronics Engineering", 1, 39, "S01_ELECTRONICS"),
    SceneSegment("S02", "Engineering the Engine", "Mechanical Engineering", 40, 96, "S02_ENGINE"),
    SceneSegment("S03", "Building the Vehicle", "Automobile Engineering", 97, 144, "S03_VEHICLE"),
    SceneSegment("S04", "Power of Sustainability", "Renewable Energy & Sustainability", 145, 195, "S04_SOLAR_BATTERY"),
    SceneSegment("S05", "Robotic Battery Installation", "Robotics & Automation", 196, 240, "S05_ROBOT_INSTALL"),
    SceneSegment("S06", "The Car Comes Alive", "Computer Science & Electrical", 241, 285, "S06_ACTIVATION"),
    SceneSegment("S07", "Building the Bridge", "Civil Engineering", 286, 345, "S07_BRIDGE"),
    SceneSegment("S08", "Entering the Institution", "Architecture", 346, 396, "S08_BUILDING"),
    SceneSegment("S09", "Scientific Discovery", "Applied Science & Chemistry", 397, 465, "S09_LAB_BEAKER"),
    SceneSegment("S10", "The Exhibition Reveal", "Brand Reveal & Transition", 466, 540, "S10_BRANDING"),
)


@dataclass(frozen=True)
class EditBeat:
    """Editorial excerpt used in the shorter 7-9s website entrance cut."""

    source_marker: str
    source_start: int
    source_end: int
    label: str

    @property
    def frame_count(self) -> int:
        return self.source_end - self.source_start + 1

    @property
    def duration_sec(self) -> float:
        return self.frame_count / FPS


# Editorial 8.0s (240 frames @ 30 FPS) short website cut — NOT double-speed playback
SHORT_CUT_TARGET_MIN_SEC: float = 7.0
SHORT_CUT_TARGET_MAX_SEC: float = 9.0

SHORT_CUT_BEATS: Tuple[EditBeat, ...] = (
    EditBeat("S01_ELECTRONICS", 14, 39, "Circuit activation"),
    EditBeat("S02_ENGINE", 62, 91, "Engine pistons in motion"),
    EditBeat("S04_SOLAR_BATTERY", 162, 191, "Solar battery charging"),
    EditBeat("S05_ROBOT_INSTALL", 204, 236, "Robotic battery installation"),
    EditBeat("S07_BRIDGE", 308, 345, "Car crossing completed bridge"),
    EditBeat("S09_LAB_BEAKER", 424, 458, "Laboratory beaker ripple"),
    EditBeat("S10_BRANDING", 486, 539, "RRGI EXHIBITION 2026 reveal"),
)
