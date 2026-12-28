# 09 — Media Validation (`EI-28` / `EI-30` / `FP-10`)

- **Existing Public Assets (`dist/` & `public/`):** `favicon.svg` (`578 B`), `robots.txt`, and `6` JPEG placeholder photos (`608–721 kB` each).
- **Engineering Journey Video Deliverables (`public/media/engineering-journey/`):** **`0 / 8` exist** (`intro-desktop.mp4`, `intro-mobile.mp4`, `film-desktop.mp4`, `film-mobile.mp4`, plus `4` `.webp` posters).
- **Verified Toolchain:** `BLENDER=False`, `FFMPEG=False`, `FFPROBE=False`.
- **Zero fake or empty video files generated.** `engineeringIntro.ts` safely keeps `enabled: false` and `hasAvailableMedia: false` so zero 404 requests occur.
