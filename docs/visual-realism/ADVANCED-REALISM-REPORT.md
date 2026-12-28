# RRGI EXHIBITION 2026 — Advanced Realism Report (`AR-01`–`AR-15`)

**Complete 75-Prompt Architecture:** `EI-01`–`30` (Storytelling & Integration) + `VR-01`–`30` (PBR/Optics/Motion Standards) + `AR-01`–`15` (Detailing, Transition & GPU Policy).

## Implemented Refinement Modules
- **`AR-01`–`AR-05`:** [ar_refinements_config.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/config/ar_refinements_config.py), [valvetrain_sync.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/animation/valvetrain_sync.py) (`0.5×` cam ratio, `1-3-4-2` firing, `6.8 mm` max valve lift clearing `8.0 mm` deck), [industrial_bay_dressing.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/modules/environment/industrial_bay_dressing.py), and [validate_ar_batch01.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/validate_ar_batch01.py).
- **`AR-06`–`AR-15`:** [ar_batch02_config.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/config/ar_batch02_config.py) & [validate_ar_batch02.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/validate_ar_batch02.py) encoding:
  - `AR-06`: `8`-stage droplet formation, `IOR 1.333`, wall-reflected ripples, microbubbles, Option B procedural mesh cache path (Mantaflow opt-in).
  - `AR-07`: `7` glass presets (`1.333` water, `1.47` borosilicate lab glass w/ attached graduations, `1.52` windshield w/ visible driver, `1.49` acrylic headlight cover).
  - `AR-08`: `6`-step PCB startup, `8` battery cutaway features, zero excessive green neon, activation strictly after battery secured.
  - `AR-09`: `6`-axis jerk-limited motion profile + `14`-step pickup/transfer/release contract separating heavy tools from PCB gripper.
  - `AR-10`: `9`-step safe parking sequence (door locked while moving), `theta = s / r`, full cabin checklist.
  - `AR-11`: `8` particle systems (`mechanical_sparks.enabled = False` for normal assembly).
  - `AR-12`: `13`-step RHD student exit, stride-coupled walk, doorway match-cut PPE.
  - `AR-13`: `AgX` (`Filmic` fallback), zero double transform, `bt709` SDR export + exact `#101B35` / `#F7F4EC` / `#FF8500` HTML overlay handoff.
  - `AR-14`: `14` motivated scene transitions (`T01`–`T14`).
  - `AR-15`: Offline vs real-time separation, `4`-tier adaptive DPR, `20`-category scorecard, `EI-02` preserved.

## Honest Verification Boundaries
- Offline Python validation & compilation pass (`0` errors).
- **Rendered comparisons (`AR-06`–`AR-14`) remain `BLOCKED`:** `blender`, `ffmpeg`, and `ffprobe` are not installed locally.
