# 08 — Bug Fix Report (Confirmed & Corrected)

1. **`useSceneReadiness.ts` (`EI-02`):** React `setState`-in-render error caught live → moved `onReady`/`onFailure` into `useEffect` (verified `0` console errors on reload).
2. **`blueprintTimeline.ts` (`EI-02`):** Untracked handoff tween could overwrite `reset()` → tracked `handoffTween` and cleared on lifecycle methods.
3. **`vehicle_anchors.py` (`EI-16`):** `DRIVER_ANCHOR` X was `-0.36` (LHD) → fixed to **`+0.36`** (Indian RHD matching steering wheel & `DOOR_FR_HINGE`).
4. **`ar_refinements_config.py` (`AR-02`):** `max_valve_lift_m` (`8.5 mm`) exceeded `EI-08` `8.0 mm` deck clearance → lowered to **`6.8 mm`** (`+1.2 mm` margin).
5. **`validate_media_outputs.py` (`EI-30`):** Wrong `REPO_ROOT` depth (`cinematics/public/...`) → fixed to `.parent.parent.parent.parent`.
6. **`EngineeringJourneyPreloader.tsx` (`EI-30` & `FP-04`/`05`):** Fixed ESLint `react-hooks/set-state-in-effect`, added `h-[100dvh] w-full` and `transition-colors duration-150 active:scale-[0.98]`.
7. **`engineering-journey/index.ts` (`EI-30`):** Removed static `FullFilmDialog` re-export to resolve Vite `INEFFECTIVE_DYNAMIC_IMPORT` warning (`FullFilmDialog` now lazy-splits to `3.41 kB`).
8. **`index.html`, `src/config/manifesto.ts`, `src/config/visit.ts` (`FP-09`):** Aligned stale `"six themed exhibition zones"` copy to **`"seven engineering disciplines"`**.
9. **`public/robots.txt` (`FP-10`):** Added minimal `robots.txt` (verified copied into `dist/robots.txt`).
10. **Earlier `proceduralTextures.ts` (`VR-01`):** Fixed ESLint `no-useless-assignment` (`let h: number;`).
