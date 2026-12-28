# Cross-Browser Compatibility Matrix (`FP-08` / `FP-10`)

Only **actually tested** browsers receive `PASS` — zero unverified browser claims.

| Browser / Platform | Status | Notes |
|---|---|---|
| Google Chrome (Desktop) | `UNVERIFIED` | Post-build QA blocked by browser subagent `429` quota |
| Microsoft Edge (Headless) | `PARTIAL` | Earlier pre-`EI-02` `#programme` visual captures verified (`1440px`, `860px`, `500px`); post-`FP-10` run pending |
| Embedded Webview Browser | `PARTIAL` | Earlier `EI-02` Architectural View verified live with zero console errors; native Fullscreen ignored by webview |
| Mozilla Firefox | `UNVERIFIED` | Not installed / not tested |
| Safari (macOS) | `UNVERIFIED` | Windows host |
| Android Chrome (`POCO C75`) | `UNVERIFIED` | Physical device testing required before launch |
| iOS Safari | `UNVERIFIED` | Physical device testing required before launch |

## Network & Fallback Readiness (Code-Verified)
- `EngineeringJourneyPreloader.tsx`: Safe fail-open on missing video, autoplay rejection, `3.2s` init timeout, `4.5s` stall watchdog, `Save-Data`, `prefers-reduced-motion`, unavailable `sessionStorage`.
- `EngineeringIllustrationViewer.tsx` & `ArchitecturalExperience.tsx`: WebGL error boundary + context-loss fallback + SVG fallbacks.
