# EI-30 — Performance Report (Measured Build vs Unmeasured Runtime Targets)

**Build Verified:** `npm run build` (`vite v8.4.6`, `tsc -b && vite build`, `3165` modules, **`11.18s`**, exit `0` — `task-4667`).

## Measured Production Bundle (`dist/assets/`)
- **Total asset count:** `50` files (`2.91 MB` total, **`2.05 MB` total JS across all lazy chunks**).
- **Critical entry chunk (`index-BhqeldXv.js`):** `685.45 kB` raw / **`214.45 kB` gzip**.
- **CSS (`index-CdaVrWSO.css`):** `133.02 kB` raw / **`25.91 kB` gzip**.
- **Heavy 3D chunks (strictly lazy-loaded — NOT in initial static preloader path):**
  - `react-three-fiber.esm-UYh5-b3K.js`: `928.59 kB` / `244.66 kB` gzip
  - `ExhibitionCanvas-g-bVdFH3.js`: `137.01 kB` / `34.82 kB` gzip
  - `EngineeringIllustrationViewer-CDBN0RVI.js`: `93.83 kB` / `27.64 kB` gzip
  - `Lightformer-CqH5eFdM.js`: `56.76 kB` / `19.84 kB` gzip
  - Individual discipline scenes: `11.73–33.26 kB` each (`3.21–9.41 kB` gzip)
- **Full-film modal (`FullFilmDialog-BRQ4p1El.js`):** `3.41 kB` / **`1.36 kB` gzip** (code-split cleanly after removing barrel re-export during `EI-30`).
- **Media files in `dist/media/engineering-journey/`:** `False` (`0` bytes — no unrendered placeholder videos shipped).
- **Shared PBR textures (`HP-03`):** **7** globally cached `128×128` `NoColorSpace` pairs reused across **9/9** material modules (~`450 KB` GPU RAM estimate).

## Runtime Targets vs Actual Measurements
| Metric | Target | Actual Measured | Status |
|---|---|---|---|
| `LCP` | `< 2.5s` | Not measured | `UNVERIFIED` (browser quota exhausted) |
| `CLS` | `< 0.1` | Not measured | `UNVERIFIED` |
| `INP` | `< 200 ms` | Not measured | `UNVERIFIED` |
| Desktop animation FPS | `60 FPS` | Not measured | `UNVERIFIED` |
| Mobile animation FPS | `>= 30 FPS` | Not measured | `UNVERIFIED` |

## Warnings Remaining
- Vite emits expected chunk-size notice (`> 500 kB`) on `index` (`685.45 kB`) and lazy `react-three-fiber` (`928.59 kB`). Consider manual `rolldownOptions.output.codeSplitting` if tightening entry budget below `500 kB` later.
