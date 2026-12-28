# RRGI EXHIBITION 2026 — Final Cinematic Audit (`EI-01`–`EI-30`)

**Audit Date:** `2026-12-28`  
**Release Decision:** **`RELEASE BLOCKED`** *(for the rendered Engineering Journey video preloader — website SPA build itself compiles and passes static checks cleanly with safe static branding fallback)*

## 1. Complete Repository Inventory (Verified)
- **Blender Python pipeline (`cinematics/engineering-journey/`):** **`272` `.py` files**, all compiling cleanly (`py_compile` exit `0`).
- **Engineering Journey docs (`docs/engineering-journey/`):** **`35` `.md` files** covering `EI-01`–`EI-30`, `EI-R01`, and final audits (after writing this batch).
- **Visual Realism docs (`docs/visual-realism/`):** **`32` `.md` files** covering `VR-01`–`VR-30`, `REALISM-IMPLEMENTATION-MATRIX.md`, and `FINAL-REALISM-AUDIT.md`.
- **Frontend SPA (`src/`):** Seven exact semantic sections in `FoundationHomePage.tsx` (`#home`, `#about`, `#exhibition`, `#projects`, `#innovators`, `#programme`, `#gallery`). Routes in `App.tsx`: `/`, redirects `/about` → `/#about`, `/exhibition` → `/#exhibition`, `/programme` → `/#programme`, plus `/projects`, `/projects/:projectId`, `/gallery`, `/visit`, `/style-guide`, `*` (404).
- **Legacy `Innovathon` symbol audit:** Zero visible occurrences of `Innovathon` in Python outside `FORBIDDEN_EVENT_NAMES` in `brand_reveal_config.py`. Four TS files retain legacy symbol names (`InnovathonBrandLockup.tsx`, `brand/index.ts`, `GlobalHeader.tsx`, `FullscreenMenu.tsx`) while visibly rendering **`RRGI` / `Exhibition` / `2026`**.

## 2. Cinematic Storyline Audit (`24` Beats — Source vs Rendered Video)
- **Source architecture (`IMPLEMENTED` / offline validated):** All `24` beats exist in `cinematics/engineering-journey/` across `EI-06`–`EI-27` (`COMPLETE_FILM_SEGMENTS`: `M01`–`M13`, `750` frames / `25.0s` @ `30 FPS`; `COMPACT_PRELOADER_BEATS`: `10` curated beats, `240` frames / `8.0s` @ `30 FPS`).
- **Rendered video frames (`BLOCKED`):** **`0 / 8`** MP4/WebP deliverables exist in `public/media/engineering-journey/` because **`blender`, `ffmpeg`, and `ffprobe` are not installed locally**.

## 3. Architectural View (`EI-02`) & Homepage Preservation
- **`EI-02` Architectural View (`#about`):** Preserved completely separate inside `src/components/architectural-view/` → `exhibition-entrance/` (`frameloop="demand"`, `SVGExhibitionScene` fallback; previously verified live in browser with zero console errors prior to Batch `VR-11`–`EI-30`).
- **Homepage `HP-01`–`HP-07`:** Preserved untouched except `HP-03` PBR material upgrades (`9/9` modules sharing `7` cached `128×128` `NoColorSpace` texture pairs) and `HeroSection.tsx` optional `Watch Full Film` trigger (hidden while `hasAvailableMedia: false`).

## 4. Preloader & Accessibility (`EI-29`)
- Single active entrance controller (`BrandedEntrance.tsx`), versioned key **`rrgi-exhibition-2026-intro-v1`**, single-source responsive video selection, `currentTime / duration` progress bar, immediate `Skip intro` + `Escape`, `3.2s` init timeout + `4.5s` stall watchdog, Save-Data & reduced-motion bypass, `sessionStorage` failure tolerance, screen-reader `narrativeDescription`, and lazy-loaded `FullFilmDialog` (`3.41 kB` / `1.36 kB` gzip own chunk).

## 5. Final 15-Category Quality Scorecard (Evidence-Based)
| # | Category | Score / 10 | Evidence / Reason |
|---|---|---:|---|
| 01 | Cinematic storytelling | `UNVERIFIED` | Source `M01`–`M13` validated offline; no rendered frames |
| 02 | Mechanical realism | `UNVERIFIED` | `EI-09` rod err `2.78e-17`, `EI-07` IK, `theta = s/r` pass; render pending |
| 03 | Materials and textures | `UNVERIFIED` | `23` Blender specs + `9/9` Three.js PBR modules wired; screenshot pending |
| 04 | Lighting and shadows | `UNVERIFIED` | Blender unavailable |
| 05 | Camera movement | `UNVERIFIED` | `validate_camera.py` pass; motion preview pending |
| 06 | Animation continuity | `UNVERIFIED` | Ownership ledgers & bridge gate (`330 < 338`) pass; render pending |
| 07 | Video quality | `BLOCKED` | `0 / 8` MP4/WebP files exist |
| 08 | Mobile responsiveness | `UNVERIFIED` | Static CSS/video selection ready; post-build browser run quota-blocked |
| 09 | Preloader usability | `8.0 / 10` | Clean fail-open, skip, Escape, Save-Data, reduced-motion; MP4 path untested live |
| 10 | Website performance | `UNVERIFIED` | Bundle built (`2.91 MB` total, `index` `214.45 kB` gzip); no Lighthouse/CWV run |
| 11 | Accessibility | `8.5 / 10` | `verify:tokens` WCAG AA/AAA pass + `sr-only` narrative + focus return; screen-reader run pending |
| 12 | Architectural video integration | `8.5 / 10` | Preserved separate `EI-02` card; previously verified live (retest pending after latest build) |
| 13 | Homepage consistency | `UNVERIFIED` | Fresh live capture blocked by browser subagent quota exhaustion |
| 14 | Code maintainability | `8.5 / 10` | `272` `.py` compile `0`, `eslint` `0`, `typecheck` `0`, single material/timeline sources |
| 15 | Production readiness | `BLOCKED` | Missing `blender` + `ffmpeg` + `0 / 8` video deliverables |

## 6. Issues Identified & Corrected During `EI-30`
1. `validate_media_outputs.py` wrong `REPO_ROOT` depth (`cinematics/public/...`) → fixed to `.parent.parent.parent.parent` and re-verified.
2. `EngineeringJourneyPreloader.tsx` ESLint `react-hooks/set-state-in-effect` (two synchronous `setState` calls inside `useEffect`) → fixed via deferred `setTimeout(..., 0)` bypass; `eslint` now exits `0`.
3. `src/components/motion/engineering-journey/index.ts` static re-export of `FullFilmDialog` prevented Vite code-splitting (`INEFFECTIVE_DYNAMIC_IMPORT` warning) → removed from barrel; `FullFilmDialog` now emits its own `3.41 kB` lazy chunk.

## 7. Remaining Blockers
- Install **Blender (`3.6 LTS` or `4.x`)** and **FFmpeg/FFprobe**, render `intro`/`film` desktop+mobile sequences, encode `8` assets into `public/media/engineering-journey/`, run `validate_media_outputs.py`, and enable flags in `engineeringIntro.ts` + `entrancePolicy.ts`.
- Browser subagent hit `RESOURCE_EXHAUSTED (429)` during live post-build QA; re-run live checks on the freshly built `dist/` once browser quota resets or user requests an alternate model.
- Confirm approved tagline (`"Where bold ideas step off the page and into the room."` in `src/config/navigation.ts:118` vs Chapter 02 label `"Ideas Beyond Boundaries"`).
