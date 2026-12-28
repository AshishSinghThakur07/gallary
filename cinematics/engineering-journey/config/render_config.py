"""Render quality profiles and FFmpeg encoding targets.

Tuned conservatively for integrated graphics (Intel UHD Graphics, 15.6 GB RAM)
during development while keeping final EI-28 delivery specs explicit.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, Tuple


@dataclass(frozen=True)
class RenderProfile:
    id: str
    width: int
    height: int
    fps: int
    samples: int
    use_shadows: bool
    shadow_cube_size: str
    use_bloom_or_glare: bool
    use_motion_blur: bool
    use_volumetrics: bool
    camera_name: str
    file_format: str
    notes: str


RENDER_PROFILES: Dict[str, RenderProfile] = {
    "DRAFT": RenderProfile(
        id="DRAFT",
        width=640,
        height=360,
        fps=30,
        samples=16,
        use_shadows=False,
        shadow_cube_size="512",
        use_bloom_or_glare=False,
        use_motion_blur=False,
        use_volumetrics=False,
        camera_name="CAM_Desktop_Main",
        file_format="PNG",
        notes="Ultra-fast layout & silhouette check on integrated graphics.",
    ),
    "PREVIEW": RenderProfile(
        id="PREVIEW",
        width=960,
        height=540,
        fps=30,
        samples=32,
        use_shadows=True,
        shadow_cube_size="1024",
        use_bloom_or_glare=False,
        use_motion_blur=False,
        use_volumetrics=False,
        camera_name="CAM_Desktop_Main",
        file_format="PNG",
        notes="Representative lighting & mechanical motion review (short ranges only).",
    ),
    "FINAL_DESKTOP": RenderProfile(
        id="FINAL_DESKTOP",
        width=1920,
        height=1080,
        fps=30,
        samples=64,
        use_shadows=True,
        shadow_cube_size="2048",
        use_bloom_or_glare=False,
        use_motion_blur=True,
        use_volumetrics=False,
        camera_name="CAM_Desktop_Main",
        file_format="PNG",
        notes="Reserved strictly for EI-28 final desktop render.",
    ),
    "FINAL_MOBILE": RenderProfile(
        id="FINAL_MOBILE",
        width=1080,
        height=1920,
        fps=30,
        samples=64,
        use_shadows=True,
        shadow_cube_size="2048",
        use_bloom_or_glare=False,
        use_motion_blur=True,
        use_volumetrics=False,
        camera_name="CAM_Mobile_Main",
        file_format="PNG",
        notes="Independently composed 9:16 mobile render (EI-28 only).",
    ),
}

# Safety ceiling for preview renders so EI-03..EI-27 never stall integrated GPUs
MAX_PREVIEW_FRAMES_DEFAULT: int = 45


@dataclass(frozen=True)
class EncodingTarget:
    filename: str
    width: int
    height: int
    fps: int
    codec: str
    crf: int
    pix_fmt: str
    color_primaries: str
    audio: bool
    subdir: str
    target_kind: str  # "full" | "intro"


ENCODING_TARGETS: Tuple[EncodingTarget, ...] = (
    EncodingTarget(
        filename="engineering-journey-full-desktop.mp4",
        width=1920,
        height=1080,
        fps=30,
        codec="libx264",
        crf=21,
        pix_fmt="yuv420p",
        color_primaries="bt709",
        audio=False,
        subdir="desktop",
        target_kind="full",
    ),
    EncodingTarget(
        filename="engineering-journey-full-mobile.mp4",
        width=1080,
        height=1920,
        fps=30,
        codec="libx264",
        crf=22,
        pix_fmt="yuv420p",
        color_primaries="bt709",
        audio=False,
        subdir="mobile",
        target_kind="full",
    ),
    EncodingTarget(
        filename="engineering-journey-intro-desktop.mp4",
        width=1920,
        height=1080,
        fps=30,
        codec="libx264",
        crf=22,
        pix_fmt="yuv420p",
        color_primaries="bt709",
        audio=False,
        subdir="desktop",
        target_kind="intro",
    ),
    EncodingTarget(
        filename="engineering-journey-intro-mobile.mp4",
        width=1080,
        height=1920,
        fps=30,
        codec="libx264",
        crf=23,
        pix_fmt="yuv420p",
        color_primaries="bt709",
        audio=False,
        subdir="mobile",
        target_kind="intro",
    ),
)

OPTIONAL_WEBM_CODEC: str = "libvpx-vp9"
OPTIONAL_WEBM_CRF: int = 33
POSTER_FILENAMES: Dict[str, str] = {
    "desktop": "engineering-journey-poster-desktop.webp",
    "mobile": "engineering-journey-poster-mobile.webp",
}
