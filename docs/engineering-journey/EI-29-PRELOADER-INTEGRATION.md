# EI-29 — React Video Preloader Integration & Architectural Preservation

**Project:** RRGI EXHIBITION 2026  
**Status:** **`IMPLEMENTED AND VERIFIED`** (`eslint=0`, `typecheck=0`, `build=0`; video activation safely gated until `EI-28` exports exist).

## Created / Updated Files
- [engineeringIntro.ts](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/config/engineeringIntro.ts): versioned session key **`rrgi-exhibition-2026-intro-v1`**, `shortDurationSec: 8.0`, `fullDurationSec: 25.0`, `selectEngineeringVideoSource()` (single-source responsive download), `shouldBypassForDataSaver()`, `recordIntroSession()`, accessible `narrativeDescription`, and `plannedPublicPaths` under `/media/engineering-journey/`. Keeps `enabled: false` / `hasAvailableMedia: false` while real MP4s are missing — **zero 404 requests issued**.
- [EngineeringJourneyPreloader.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/engineering-journey/EngineeringJourneyPreloader.tsx): full-viewport Deep Navy overlay, muted/inline/no-loop HTML5 video, real `currentTime / duration` Signature Orange progress bar, immediate accessible `Skip intro` + `Escape` + safe-area insets, startup timeout (`3.2s`) & stall watchdog (`4.5s`), autoplay rejection / Save-Data / reduced-motion bypass, graceful unavailable `sessionStorage`. Fixed ESLint `react-hooks/set-state-in-effect` during `EI-30`.
- [FullFilmDialog.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/engineering-journey/FullFilmDialog.tsx): lazy-loaded modal (`3.41 kB` / `1.36 kB` gzip own chunk after removing barrel re-export!) with play/pause, seek, replay, fullscreen, `Escape`, focus restoration, and screen-reader narrative.
- [BrandedEntrance.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/motion/BrandedEntrance.tsx): wires `'engineering-journey'` cleanly with safe static fallback while exports are missing.
- [HeroSection.tsx](file:///c:/Users/ASUS/OneDrive/Desktop/GALLARY/src/components/hero/HeroSection.tsx): mounts optional `Watch Full Film` button & `FullFilmDialog` **strictly when** real full-film media exists (keeps hero uncluttered right now).
- **Architectural View (`EI-02`):** Completely preserved & separate inside `#about`.
