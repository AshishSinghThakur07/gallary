# 02 — Cinematic Preloader Audit (`31` Story Beats)

**Offline Source Coverage:** **`31 / 31` beats** implemented in Python (`cinematics/engineering-journey/`) and validated offline across `16 / 16` scripts (`0` failures).  
**Rendered Video Coverage:** **`0 / 31` rendered** (`BLENDER=False`, `FFMPEG=False`, `FFPROBE=False`).

- **Version A (`Complete Engineering Film`):** `M01`–`M13`, **`750` frames / `25.0s`** @ `30 FPS`.
- **Version B (`Compact Website Preloader`):** `10` curated match-cut beats, **`240` frames / `8.0s`** @ `30 FPS` (never accelerated full film).
- **Verified Key Invariants:**
  - `EI-06` PCB → `EI-07` rail IK (`15` poses, `3.84 m` reach)
  - `EI-08`/`EI-09` inline-4 slider-crank (`max_rod_length_error_m = 2.78e-17`) + `AR-02` `0.5×` cam / `1-3-4-2` firing / `6.771 mm` valve lift (`< 8.0 mm` deck)
  - `EI-11`–`EI-16` single RHD hybrid crossover (`+0.36` driver anchor, `tire_ground_gap_m = 0.0`, battery bay closed strictly after `frame 236`)
  - `EI-17`–`EI-20` no-slip rolling (`theta = s/r`, `24.54` revs) + bridge gate (`complete 330 < entry 338`, `y_330 = 16.0 m`)
  - `EI-21`–`EI-25` conceptual 3-floor campus + `1.72 m` student (`23`-bone rig, `+0.44 m` RHD exit clearance, `0.72 m/s` stride) + double-walled `IOR 1.47/1.50` beaker + Option B procedural droplet/ripples/18 bubbles
  - `EI-26` exact **`RRGI EXHIBITION 2026`** ripple → `#101B35` → `#F7F4EC` handoff (`0` Innovathon strings in Python outside `FORBIDDEN_EVENT_NAMES`).
