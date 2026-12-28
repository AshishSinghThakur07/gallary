# EI-28 — Final Rendering, Export & Optimization Pipeline

**Project:** RRGI EXHIBITION 2026  
**Status:** Resumable scripts & encoders **`IMPLEMENTED`** · **Actual video exports `BLOCKED`** (neither `blender` nor `ffmpeg`/`ffprobe` is installed on this machine).

## Hardware Target
- ASUS Vivobook 16 (`i5-13420H` / `15.6 GB RAM` / **`Intel(R) UHD Graphics`** / Windows).
- Configured strictly for **Blender Eevee** with resumable PNG sequence skipping (zero CUDA/OptiX assumptions).

## Created Pipeline Scripts
- [render_production.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/render_production.py) — resumable PNG renderer (`--dry-run` verified).
- [encode_final_videos.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/encode_final_videos.py) — targets `public/media/engineering-journey/` (`H.264`, `yuv420p`, `bt709`, `+faststart`, `-an`, `CRF 21–23`, WebP posters `q82`; `--dry-run` verified).
- [validate_media_outputs.py](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/cinematics/engineering-journey/scripts/validate_media_outputs.py) — FFprobe checker targeting `GALLARY\public\media\engineering-journey` (fixed `.parent` depth bug during `EI-30`).

## Planned Deliverables (0 / 8 Currently Present — Zero Fake Placeholders)
`intro-desktop.mp4` (`1920×1080`, `2–5 MB` target) · `intro-mobile.mp4` (`1080×1920`, `1.5–4 MB` target) · `film-desktop.mp4` (`1920×1080`, `6–15 MB` target) · `film-mobile.mp4` (`1080×1920`) · matching `4` `.webp` posters.

## Unblocking Steps
1. Install Blender `3.6 LTS` or `4.x` + FFmpeg/FFprobe on `PATH`.
2. Build `.blend` scene from `scripts/build_scene.py`, run `render_production.py`, then `encode_final_videos.py`, then `validate_media_outputs.py`.
3. Flip `enabled: true` and `hasAvailableMedia: true` in `src/config/engineeringIntro.ts` + `experienceMode: 'engineering-journey'` in `entrancePolicy.ts`.
