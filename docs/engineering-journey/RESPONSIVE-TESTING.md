# EI-30 — Responsive Testing Matrix

**Status:** Static responsive architecture verified · Live post-build browser verification **`UNVERIFIED`** *(browser QA subagent stopped with `RESOURCE_EXHAUSTED (429)` quota error)*.

## Responsive Media & Layout Coverage (Code-Verified)
- **Preloader (`EngineeringJourneyPreloader.tsx` + `selectEngineeringVideoSource()`):** Selects `intro-mobile.mp4` (`1080×1920`) only when `innerWidth < 768 && innerHeight >= innerWidth`; desktop/landscape uses `intro-desktop.mp4` (`1920×1080`). Never downloads both files simultaneously. Safe-area insets applied to persistent header label and `Skip intro` (`min-h-[44px] min-w-[44px]`).
- **Full Film Dialog (`FullFilmDialog.tsx`):** Responsive `max-w-5xl` container, `p-4 sm:p-8`, `aspect-video object-contain`.
- **HP-03 (`EngineeringIllustrationViewer.tsx`):** Adaptive DPR (`HIGH [1, 1.5]`, `BALANCED [1, 1.25]`, `LOW [0.75, 1.0]`).

## Viewport Matrix (`Simulated` vs `Physical Device`)
| Category | Viewports | Live Post-Build Status | Earlier Pre-EI-30 Evidence |
|---|---|---|---|
| Mobile | `320×568`, `360×800`, `375×812`, `390×844`, `412×915`, `430×932` | `UNVERIFIED` (429 quota) | `#programme` verified at `500px` |
| Tablet | `768×1024`, `820×1180`, `1024×1366` | `UNVERIFIED` (429 quota) | `#programme` verified at `860px` |
| Desktop | `1280×720`, `1366×768`, `1440×900`, `1536×864`, `1920×1080`, `2560×1440` | `UNVERIFIED` (429 quota) | `#programme` (`1440px`) + `EI-02` verified earlier |
| Physical devices | iOS Safari / Android Chrome / Desktop Firefox | `NOT TESTED` | None |
