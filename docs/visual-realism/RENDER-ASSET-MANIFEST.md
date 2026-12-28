# Render Asset Manifest (`AR-15` / `EI-28`)

**Target Directory:** `C:\Users\ASUS\OneDrive\Desktop\GALLARY\public\media\engineering-journey\`  
**Toolchain Check (`2026-12-28`):** `BLENDER=False` · `FFMPEG=False` · `FFPROBE=False`

| Asset | Planned Dimensions | Codec / Format | Target Size | Actual On-Disk Size | Status |
|---|---|---|---:|---:|---|
| `intro-desktop.mp4` | `1920×1080` (`8.0s`, `30 FPS`) | H.264 `yuv420p` `bt709` `-an` | `2–5 MB` | `—` | `MISSING_NOT_RENDERED` |
| `intro-mobile.mp4` | `1080×1920` (`8.0s`, `30 FPS`) | H.264 `yuv420p` `bt709` `-an` | `1.5–4 MB` | `—` | `MISSING_NOT_RENDERED` |
| `film-desktop.mp4` | `1920×1080` (`25.0s`, `30 FPS`) | H.264 `yuv420p` `bt709` `-an` | `6–15 MB` | `—` | `MISSING_NOT_RENDERED` |
| `film-mobile.mp4` | `1080×1920` (`25.0s`, `30 FPS`) | H.264 `yuv420p` `bt709` `-an` | `5–12 MB` | `—` | `MISSING_NOT_RENDERED` |
| `intro-desktop.webp` | `1920×1080` | WebP (`q82`) | `< 200 KB` | `—` | `MISSING_NOT_RENDERED` |
| `intro-mobile.webp` | `1080×1920` | WebP (`q82`) | `< 200 KB` | `—` | `MISSING_NOT_RENDERED` |
| `film-desktop.webp` | `1920×1080` | WebP (`q82`) | `< 200 KB` | `—` | `MISSING_NOT_RENDERED` |
| `film-mobile.webp` | `1080×1920` | WebP (`q82`) | `< 200 KB` | `—` | `MISSING_NOT_RENDERED` |

**Website Frontend Safety:** `src/config/engineeringIntro.ts` keeps `enabled: false` and `hasAvailableMedia: false`, so zero broken requests occur in production until all `8` real files are rendered, encoded, and validated via `scripts/validate_media_outputs.py`.  
**Architectural View (`EI-02`):** Uses independent preserved real-time R3F + `SVGExhibitionScene` (no external MP4 dependency).
