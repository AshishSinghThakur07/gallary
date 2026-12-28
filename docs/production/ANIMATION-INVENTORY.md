# Animation Inventory (`FP-03` / `FP-10`)

Verified actual component inventory across **RRGI EXHIBITION 2026** (`2026-12-28`):

| ID | Location | Component / Path | Rendering Tech | Lifecycle / Controls |
|---|---|---|---|---|
| `Preloader` | Global `/` | `BrandedEntrance.tsx` → `EngineeringJourneyPreloader.tsx` (gated) / `StaticEntrance` (active default) | HTML5 `<video>` (gated pending `EI-28`) / Static DOM | `rrgi-exhibition-2026-intro-v1`, `100dvh`, `Skip intro`, `Escape`, Save-Data & reduced-motion bypass |
| `Arch View` | `#about` | `ArchitecturalExperience.tsx` → preserved `exhibition-entrance/` (`EI-02`) | R3F `frameloop="demand"` + `SVGExhibitionScene` fallback | Play/Pause/Replay/Fullscreen, `IntersectionObserver` pause, tab-hidden pause |
| `HP-01` | `#home` | `HeroSection.tsx` → `ResonanceFieldViewer.tsx` | R3F `24×24` instanced rods + `PMREM` softbox + SVG fallback | Pointer parallax, lazy chunk, reduced-motion static |
| `HP-02` | `#about` | `ManifestoSection.tsx` → `ShowcaseScaleGrid` | GSAP + ScrollTrigger + DOM/SVG | Scroll-triggered, zero WebGL |
| `HP-03` | `#exhibition` | `ExhibitionCategories.tsx` → `EngineeringIllustrationViewer.tsx` | Single persistent R3F viewport + `EngineeringEcosystem` + `7` lazy scenes | **9/9** material modules share `7` `128×128` `NoColorSpace` texture pairs; out-of-view & tab pause; adaptive DPR |
| `HP-04` | `#projects` | `FeaturedProjects.tsx` | HTML/CSS horizontal gallery | Crisp editorial transitions |
| `HP-05` | `#innovators` | `LeadershipMessage.tsx` | HTML/CSS/GSAP editorial | Zero WebGL |
| `HP-06` | `#programme` | `ProgrammeTimeline.tsx` | Pure CSS/HTML Swiss broadsheet | Zero JS loop overhead |
| `HP-07` | `#gallery` | `GalleryPreviewSection.tsx` | HTML/CSS collage | Zero WebGL |
| `Blender` | Offline | `cinematics/engineering-journey/` (`278` `.py` files) | Blender `Eevee` (`16/16` offline validators pass) | Not rendered (`blender`/`ffmpeg` absent) |
