# VR-17 — Global Illumination & Indirect Light Bouncing

**Project:** RRGI EXHIBITION 2026

## Engine-Honest Indirect Lighting Strategy (`GI_ENGINE_STRATEGIES`)
Approximations are explicitly separated from full path tracing:

| Profile | Path Traced? | Method | Bounces / Blending | Usage |
|---|---|---|---|---|
| `CYCLES_CPU_REF` | **Yes** | Multi-bounce CPU path tracing + denoising | `max 6` (`diff 3`, `gloss 3`, `trans 6`) | Low-res reference verification & `EI-28` comparison |
| `EEVEE_APPROX` | **No** | Irradiance volume probes + 4-light area fill + procedural studio dome | `probe_blend_m = 0.45`, screen raytracing in `FINAL_EEVEE` only | Default iteration & `FINAL_EEVEE` |
| `THREEJS_REALTIME` | **No** | `PMREM` `<Environment><Lightformer>` + `hemisphereLight` + cool fill directional | Static (`frames={1}`) | `EI-02`, `HP-01`, `HP-03` |

## Restrained Color Bounce Rules (`COLOR_BOUNCE_GUIDELINES`)
- **Robot housing:** subtle orange bounce confined near elbow/workstation (`LGT_Practical_Orange` capped at `65 W`) — zero global orange contamination.
- **Studio floor:** restrained Warm Ivory indirect lift into vehicle underbody / chassis cavities.
- **Backdrop:** cool Deep Navy fill preserving mechanical silhouettes without flattening shadows.

## Homepage Application
- **HP-03 (`StudioLighting.tsx`):** `hemisphereLight` (`#F5ECD9` / `#1A2840`, `0.78`), warm key (`2.6`), cool fill (`1.12`), rear rim (`1.52`), `frames={1}` `<Environment>` softboxes — zero dynamic multi-bounce GI overhead.
- **HP-01 (`ResonanceFieldScene.tsx`):** `PMREMGenerator` softbox cubemap precomputed once per variant.

## Verification
- Before/after Cycles vs Eevee indirect-light frames: `BLOCKED` (Blender unavailable). No approximation is reported as full path tracing.
