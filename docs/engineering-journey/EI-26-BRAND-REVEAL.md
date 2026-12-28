# EI-26 — Cinematic Brand Reveal & Homepage Transition

**Project:** RRGI EXHIBITION 2026  
**Status:** Source architecture & validator **`IMPLEMENTED`** · Preview frames **`BLOCKED`** (Blender unavailable).

## Created Modules
- [brand_reveal_config.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/config/brand_reveal_config.py)
- `modules/branding/{__init__,ripple_compositor,brand_particles,brand_typography}.py`
- [brand_reveal.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/animation/brand_reveal.py)

## Key Decisions
- **Exact Wordmark:** `RRGI` / `EXHIBITION` / `2026` (zero Innovathon 2.0 / Invented logo text; `FORBIDDEN_EVENT_NAMES` asserted by `brand_reveal.py`).
- **Tagline Discrepancy Resolved Honestly:** Verified approved site tagline in `src/config/navigation.ts:118` (`MENU_EDITORIAL_META.statement`) is **`"Where bold ideas step off the page and into the room."`**. `"Ideas Beyond Boundaries"` is Section `02`'s chapter label (`navigation.ts:44`), NOT the global tagline.
- **8-Stage Ripple → Navy → Ivory Handoff (`frames 700–750`):** camera approach → circular spread → elongated light reflection → full-viewport liquid → thin `#FF8500` ring → `#101B35` Deep Navy → ring-to-accent contraction → staggered unblurred vector/HTML wordmark → `520 ms` handoff to Warm Ivory `#F7F4EC` `HeroSection.tsx`.
- **Particles:** Capped at `28` warm-orange floating particles (`allow_sparks_or_fireworks = False`).
- **Typography:** Strictly zero motion blur or DOF (`apply_motion_blur_to_text = False`).

## Verification
- `python cinematics/engineering-journey/animation/brand_reveal.py`: exit `0`.
- Low-resolution preview frames: **`BLOCKED`** (Blender unavailable).
