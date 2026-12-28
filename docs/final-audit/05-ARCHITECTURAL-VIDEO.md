# 05 — Architectural Video Preservation (`EI-02` / `FP-07`)

- **Permanent Location:** Section `02` (`#about`), `PaperSceneFrame` — `SCALE MODEL / Conceptual Layout / ARCHITECTURAL VIEW`.
- **Implementation:** `src/components/architectural-view/{ArchitecturalExperience,ArchitecturalMedia,ArchitecturalControls,index}.tsx` wrapping preserved `src/components/motion/exhibition-entrance/` (`122/122` source files preserved intact, `MiniatureModelScene.tsx` kept on disk).
- **Controls & Lifecycle:** Independent single-run autoplay, Pause/Play, Replay, Fullscreen (native API ignored in embedded webview; untested in desktop Chrome/Edge/Firefox), `IntersectionObserver` pause when scrolled offscreen, tab-hidden pause, `prefers-reduced-motion` static `SVGExhibitionScene` poster.
- **Separation Guarantee:** Completely decoupled from global `BrandedEntrance.tsx` (`static-placeholder` / future `engineering-journey` MP4). Earlier live webview verification confirmed **zero console errors** after fixing `useSceneReadiness.ts`.
