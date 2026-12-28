"""Authoritative EI-27 unified master timeline reconciling EI-06..EI-26 (zero `bpy`).

Provides TWO distinct edits at 30 FPS:
- VERSION A: Complete Engineering Film (`750` frames = `25.0s`)
- VERSION B: Compact Website Preloader (`240` frames = `8.0s`, curated match cuts — NOT sped up!)

Legacy `config/animation_config.py` (`540`-frame draft) remains intact for compatibility.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Tuple

FPS: int = 30
COMPLETE_FILM_FRAMES: int = 750
COMPLETE_FILM_DURATION_SEC: float = COMPLETE_FILM_FRAMES / FPS  # 25.0s


@dataclass(frozen=True)
class MasterSceneEntry:
    code: str
    discipline: str
    title: str
    frame_start: int
    frame_end: int
    lighting_profile: str
    motivated_transition_out: str

    @property
    def frame_count(self) -> int:
        return self.frame_end - self.frame_start + 1


# Contiguous 1..750 (25.0s) unified master storyboard — zero gaps, zero overlaps
COMPLETE_FILM_SEGMENTS: Tuple[MasterSceneEntry, ...] = (
    MasterSceneEntry("M01", "Electronics", "PCB & circuit activation", 1, 60, "INDUSTRIAL_STUDIO", "Orange trace -> robot controller"),
    MasterSceneEntry("M02", "Robotics", "Arm initialization & pickup", 61, 120, "INDUSTRIAL_STUDIO", "Gripper reveals engine assembly"),
    MasterSceneEntry("M03", "Mechanical", "Engine assembly & slider-crank", 121, 195, "INDUSTRIAL_STUDIO", "Crankshaft motion -> bay lift"),
    MasterSceneEntry("M04", "Automobile", "Engine install in hybrid chassis", 196, 255, "INDUSTRIAL_STUDIO", "HV harness -> solar array"),
    MasterSceneEntry("M05", "Sustainability", "Solar panel & battery charging", 256, 315, "OUTDOOR_SOLAR", "Charge pulse -> robot tool C"),
    MasterSceneEntry("M06", "Electrical/Robotics", "Robotic battery installation", 316, 375, "INDUSTRIAL_STUDIO", "Battery pulse -> dashboard"),
    MasterSceneEntry("M07", "Automobile/CS", "Body assembly & ignition", 376, 435, "AUTOMOTIVE_STUDIO", "Headlights -> departure road"),
    MasterSceneEntry("M08", "Civil", "Acceleration & bridge build", 436, 495, "BRIDGE_ARCHITECTURE", "Deck completes before crossing"),
    MasterSceneEntry("M09", "Transportation", "Cable-stayed bridge crossing", 496, 555, "BRIDGE_ARCHITECTURE", "Roadway reveals campus"),
    MasterSceneEntry("M10", "Architecture", "Campus arrival & parking", 556, 615, "BRIDGE_ARCHITECTURE", "Parked RHD door opens"),
    MasterSceneEntry("M11", "Human Experience", "Student exit & lab entry", 616, 660, "SCIENTIFIC_LAB", "Doorway match-cut + lab coat"),
    MasterSceneEntry("M12", "Applied Science", "Beaker droplet & ripple", 661, 705, "SCIENTIFIC_LAB", "Top-down circular ripple"),
    MasterSceneEntry("M13", "Branding", "RRGI EXHIBITION 2026 reveal", 706, 750, "INDUSTRIAL_STUDIO", "Navy -> Warm Ivory hero handoff"),
)


@dataclass(frozen=True)
class PreloaderCutBeat:
    source_code: str
    source_start: int
    source_end: int
    label: str

    @property
    def frame_count(self) -> int:
        return self.source_end - self.source_start + 1


# Version B: separately edited 8.0s (240 frames @ 30 FPS) website preloader cut
COMPACT_PRELOADER_BEATS: Tuple[PreloaderCutBeat, ...] = (
    PreloaderCutBeat("M01", 20, 41, "Electronic activation"),          # 22f
    PreloaderCutBeat("M02", 82, 103, "Robotic pickup"),                # 22f
    PreloaderCutBeat("M03", 145, 172, "Pistons & crankshaft"),         # 28f
    PreloaderCutBeat("M05", 274, 295, "Solar battery charging"),       # 22f
    PreloaderCutBeat("M06", 336, 359, "Robotic battery install"),      # 24f
    PreloaderCutBeat("M07", 404, 423, "Vehicle completion"),           # 20f
    PreloaderCutBeat("M09", 514, 537, "Bridge crossing"),              # 24f
    PreloaderCutBeat("M10", 576, 591, "Campus arrival"),               # 16f
    PreloaderCutBeat("M12", 674, 701, "Beaker droplet & ripple"),      # 28f
    PreloaderCutBeat("M13", 716, 749, "RRGI EXHIBITION 2026 reveal"),  # 34f
)
