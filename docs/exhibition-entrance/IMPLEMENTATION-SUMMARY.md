# RRGI EXHIBITION 2026 — Cinematic Exhibition Assembly Summary & Maintenance Guide

**Official Event Name:** `RRGI EXHIBITION 2026`  
**Experience:** Cinematic Isometric Exhibition Assembly (AN-01 through AN-20)

---

## 1. What Was Built

A progressive-enhancement, architecture-inspired opening experience layered cleanly over the existing **RRGI EXHIBITION 2026** homepage (`/`):

1. **Engineering Blueprint (`0.00–0.50s`):** World-space drafting grid, perimeter, booth footprints, walkway, and orange drawing head.
2. **Architectural Platform (`0.50–1.00s`):** Multi-layer plinth, Warm Ivory deck, central walkway, and threshold accent.
3. **Exhibition Stalls & Gateway (`1.00–1.80s`):** Six modular booths (A–F) + front entrance gateway.
4. **Scientific Exhibits (`1.80–2.50s`):** Robotics (A), Renewable Energy (B), Space Satellite (C), Electronics PCB (D), Smart Infrastructure (E), and Computing (F).
5. **Robotic Pick-and-Place (`1.45–2.70s`):** Articulated orange industrial arm transferring a processor chip onto Booth D's PCB socket.
6. **Cinematic Lighting (`2.50–3.00s`):** Controlled architectural key, rim, gateway, and overhead strip activation.
7. **Official Event Branding (`3.00–3.50s`):** Screen-space masked reveal of `RRGI EXHIBITION 2026` with a single Signature Orange hairline.
8. **Camera Choreography (`0.00–4.00s`):** Five continuous orthographic shots ending outside the entrance gateway.
9. **Seamless Homepage Transition (`3.50–4.00s`):** Deep Navy sliding gateway doors conceal the WebGL scene (`3.73s`, canvas unmounts immediately) and part outward to unveil the real Warm Ivory homepage hero.

## 2. Core Technologies

- React 19, TypeScript 6, Vite 8, Tailwind CSS v4
- `three`, `@react-three/fiber`, `@react-three/drei` (strictly lazy-loaded inside `CinematicEntrance3D` chunk only)
- `gsap` (single authoritative `MasterEntranceTimeline` + independent `svgEntranceTimeline`)
- Self-hosted Fontsource variable fonts (`Space Grotesk`, `Fraunces`, `Manrope`)

## 3. Rendering Modes

- **`FULL_3D`:** High-tier procedural 3D (`2048px` shadows, DPR `1.0–1.75`).
- **`OPTIMIZED_3D`:** Balanced-tier 3D (`1024px` shadows, DPR `1.0–1.5`, 1 point light).
- **`SVG`:** Zero-Three.js isometric vector fallback (`~2.60s`, **`4.66 kB` gzipped**).
- **`STATIC`:** Zero-animation minimal navy + wordmark fallback.
- **`BYPASS`:** Instant direct homepage access (internal routes, returning sessions, reduced motion).

## 4. Key Configuration & Maintenance Files

| Task | File |
|---|---|
| **Disable entrance or roll back to legacy** | `src/components/motion/exhibition-entrance/config/entrancePolicy.ts` (`enabled`, `legacyFallback`) |
| **Change session key, eligible routes, or timeouts** | `src/components/motion/exhibition-entrance/config/entrancePolicy.ts` |
| **Adjust master timeline durations/overlap** | `src/components/motion/exhibition-entrance/config/timelineConfig.ts` |
| **Adjust camera shots & framing** | `src/components/motion/exhibition-entrance/config/cameraPaths.ts` & `config/responsiveConfig.ts` |
| **Adjust branding copy or hairline** | `src/components/motion/exhibition-entrance/config/brandingConfig.ts` (sources from `src/config/navigation.ts`) |
| **Modify quality tiers & DPR caps** | `src/components/motion/exhibition-entrance/config/entranceConfig.ts` & `config/responsiveConfig.ts` |
| **Modify booth / exhibit / robot layout** | `config/sceneConfig.ts`, `config/stallConfig.ts`, `config/exhibitConfig.ts`, `config/roboticsConfig.ts` |
| **Adjust lighting intensities** | `src/components/motion/exhibition-entrance/config/lightingConfig.ts` |
| **Customize SVG fallback** | `src/components/motion/exhibition-entrance/fallback/` |

## 5. Development Preview & Inspection

Run `npm run dev` and open **`http://localhost:5173/style-guide`** (strictly `import.meta.env.DEV` — excluded from production builds). The inspector provides:
- `3D | SVG | STATIC` mode switcher
- `Play Master` / `Pause` / `Resume` / `Complete All` / `Reset` / `Slow (0.25×)` / Scrub slider
- Stage jumps (`BLUEPRINT`–`TRANSITION`), camera shot buttons, and 11 responsive viewport presets (`2560×1080`–`320×640` + `844×390`)
- Real throttled `gl.info` diagnostics (draw calls, triangles, geometries, textures)
- `AN-16` session reset & deadline simulation controls

## 6. Build & Deployment

```bash
npm run typecheck
npm run lint
npm run verify:tokens
npm run build
```

Deploy the generated `dist/` folder to your static host with SPA fallback routing (`/* -> /index.html`). Test a fresh incognito tab on `/` after deploying, then verify internal routes (`/projects`, `/about`, `/visit`) load immediately without downloading the `CinematicEntrance3D` chunk.
