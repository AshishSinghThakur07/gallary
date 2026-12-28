"""Deterministic radial ripple wave evaluation with physical damping (VR-28)."""

from __future__ import annotations

import math

from config.fluid_config import BEAKER_SPEC, DROPLET_TIMING, RIPPLE_SPEC


def evaluate_ripple_height_m(radius_m: float, frame: float) -> float:
    """Compute height offset (m) at distance `radius_m` from impact center."""
    t0 = float(DROPLET_TIMING["impact_frame"])
    if frame < t0:
        return 0.0
    dt = (frame - t0) / float(DROPLET_TIMING["fps"])
    inner_r = float(BEAKER_SPEC["inner_radius_m"])
    if radius_m > inner_r:
        return 0.0

    amp = float(RIPPLE_SPEC["initial_amplitude_m"])
    speed = float(RIPPLE_SPEC["wave_speed_m_s"])
    lam = float(RIPPLE_SPEC["wavelength_m"])
    t_damp = float(RIPPLE_SPEC["temporal_damping"])
    r_damp = float(RIPPLE_SPEC["radial_damping"])
    front = speed * dt
    if radius_m > front + lam * 0.5:
        return 0.0

    k = (2.0 * math.pi) / lam
    phase = k * (radius_m - front)
    envelope = math.exp(-t_damp * dt) * math.exp(-r_damp * radius_m)
    # Soft boundary fade near inner borosilicate glass wall (zero wall clipping)
    wall_fade = min(1.0, max(0.0, (inner_r - radius_m) / 0.008))
    depression = -amp * math.exp(-((radius_m / 0.008) ** 2)) * math.exp(-8.0 * dt)
    wave = amp * 0.68 * math.sin(phase) * envelope
    return (depression + wave) * wall_fade
