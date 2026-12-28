# 06 — Performance Report (`Before vs After`)

- **Build Output Comparison (Verified Vite Logs):**
  - Pre-`EI-02` baseline (`task-3710`): `3156` modules, `index-NPohMgAq.js` `658.75 kB` / `207.45 kB` gzip.
  - Final `FP-10` build (`task-4789`, `20.14s`): `3165` modules, **`index-C3aHxHig.js` `685.53 kB` / `214.46 kB` gzip** (`+7.01 kB` gzip delta for `EI-02` + `EI-29` + `engineeringIntro`!), `index-DzEpezZJ.css` `133.06 kB` / `25.93 kB` gzip, `FullFilmDialog` cleanly lazy-split (`3.41 kB` / `1.36 kB` gzip), **`dist/media/engineering-journey`: `0` bytes**.
- **Shared GPU Textures (`HP-03`):** `7` cached `128×128` `NoColorSpace` pairs shared across all `9/9` material modules (~`450 KB` GPU RAM).
- **Unmeasured Runtime Targets (`UNVERIFIED` — browser quota `429`):**
  - `LCP < 2.5s` · `CLS < 0.1` · `INP < 200 ms` · Desktop `60 FPS` · Mobile `>= 30 FPS` · Lighthouse `>= 90` — **NOT measured; zero invented values.**
