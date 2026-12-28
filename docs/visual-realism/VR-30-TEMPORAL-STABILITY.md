# VR-30 — Temporal Anti-Aliasing & Frame Stability

**Project:** RRGI EXHIBITION 2026

## Anti-Aliasing & Stability Strategy
- **Blender (`DRAFT`/`PREVIEW`/`FINAL_EEVEE`/`FINAL_CYCLES`):** Controlled Object-space procedural frequencies (`config/realism_config.py`), smooth shading, moderate motion blur shutter (`0.22` hero mechanical, `0.35` default), `AgX` (`Filmic` fallback). Full TAA accumulation / shadow jitter visual audit remains `BLOCKED` until Blender is installed.
- **Three.js (`HP-03` `EngineeringIllustrationViewer.tsx`, `HP-01`, `EI-02`):**
  - Adaptive DPR caps (`HIGH [1, 1.5]`, `BALANCED [1, 1.25]`, `LOW [0.75, 1.0]`).
  - Cached mipmapped `NoColorSpace` textures (`LinearMipmapLinearFilter`) preventing high-frequency moiré shimmer on brushed metals & concrete.
  - Persistent single WebGL viewport pausing cleanly when scrolled out of view (`isVisibleNow`) or tab-hidden (`isTabHidden`); `EI-02` uses `frameloop="demand"`.
  - Thin geometry & vector lines kept crisp; no heavy post-processing TAA/bloom dependency added.

## Unified 8-Profile Consistency (`UNIFIED_RENDER_PROFILES`)
`DRAFT` · `PREVIEW` · `FINAL_EEVEE` · `FINAL_CYCLES` · `REAL_TIME_HIGH` · `REAL_TIME_BALANCED` · `REAL_TIME_LOW` · `SVG_STATIC`.

## Video Compression Prep (`VIDEO_COMPRESSION_PREP`, `EI-28` only — NOT encoded)
- Target: `H.264 MP4` + `VP9 WebM`, `bt709`, `yuv420p` (encoded from `10-bit` master to prevent dark navy `#101B35` banding and preserve `#FF8500` chroma + fine circuit traces/bridge cables).
- `encoding_executed_in_vr30 = False` (enforced by `quality_validation.py`).

## Verification
- **Not measured / not claimed:** No fabricated 60 FPS claims, no complete cinematic render, no production build executed.
