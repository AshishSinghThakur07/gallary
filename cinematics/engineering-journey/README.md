# RRGI EXHIBITION 2026 — Engineering Journey Cinematics

Reproducible Blender Python + FFmpeg production pipeline for **One Journey. Multiple Disciplines.** (`EI-03` foundation).

> **Local runtime note (verified `2026-12-28`):** `blender` and `ffmpeg`/`ffprobe` are not yet installed on this workstation. Install them before running scene builds or encodes:
> ```powershell
> winget install BlenderFoundation.Blender
> winget install Gyan.FFmpeg
> ```

## Directory Layout
- `config/` — Pure-Python pipeline specs (zero `bpy` imports; testable via standalone Python 3.11)
- `modules/` — Reusable Blender builders (environment, materials, lighting, cameras, timeline)
- `scripts/` — CLI entry points (`build_scene.py`, `render_preview.py`, `encode_video.py`, `validate_scene.py`)
- Generated on demand & git-ignored: `blender/working/`, `previews/`, `exports/`, `reports/`

## Standalone Validation (No Blender Required)
```powershell
python cinematics/engineering-journey/scripts/validate_scene.py --dry-run-config
python cinematics/engineering-journey/scripts/encode_video.py --dry-run --include-webm
```

## Blender Execution (Blender 3.6 LTS or 4.x)
```powershell
# Build dedicated RRGI_Engineering_Journey scene (never deletes unrelated scenes)
blender --background --python cinematics/engineering-journey/scripts/build_scene.py -- --profile DRAFT

# Validate live scene invariants
blender --background cinematics/engineering-journey/blender/working/engineering-journey-base.blend `
  --python cinematics/engineering-journey/scripts/validate_scene.py

# Render a single low-res draft still (640x360, 16 samples)
blender --background cinematics/engineering-journey/blender/working/engineering-journey-base.blend `
  --python cinematics/engineering-journey/scripts/render_preview.py -- --profile DRAFT --still 1
```

## Asset Separation
Never place `.blend` files, preview frames, or raw PNG sequences under `public/`. Only final compressed WebM/MP4 deliverables and posters from `EI-28` will be copied into `public/media/engineering-intro/`.
