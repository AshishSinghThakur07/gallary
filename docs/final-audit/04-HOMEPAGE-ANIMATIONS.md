# 04 — Homepage Animations Audit (`7` Sections)

| ID | Section | Component | Tech | Status & Audit Notes |
|---|---|---|---|---|
| `HP-01` | `#home` | `HeroSection.tsx` → `ResonanceFieldViewer.tsx` | R3F `24×24` instanced rods + `PMREM` + SVG fallback | Preserved untouched; lazy chunk; optional `Watch Full Film` hidden until MP4 exists |
| `HP-02` | `#about` | `ManifestoSection.tsx` → `ShowcaseScaleGrid` | GSAP + ScrollTrigger + DOM/SVG | Preserved; manifesto copy updated to **`seven engineering disciplines`** |
| `HP-03` | `#exhibition` | `ExhibitionCategories.tsx` → `EngineeringIllustrationViewer.tsx` | Single persistent R3F viewport + `7` lazy scenes + overview | **9/9** material modules upgraded w/ `7` shared `128×128` `NoColorSpace` texture pairs; pauses out-of-view & tab-hidden |
| `HP-04` | `#projects` | `FeaturedProjects.tsx` | HTML/CSS horizontal gallery | Preserved untouched |
| `HP-05` | `#innovators` | `LeadershipMessage.tsx` | HTML/CSS/GSAP editorial | Preserved untouched; real photography untouched |
| `HP-06` | `#programme` | `ProgrammeTimeline.tsx` | Pure CSS/HTML Swiss broadsheet | Preserved untouched (verified earlier at `1440px`, `860px`, `500px`) |
| `HP-07` | `#gallery` | `GalleryPreviewSection.tsx` | HTML/CSS collage | Preserved untouched |

*(Post-build live screenshot verification of upgraded `HP-03` PBR materials pending browser quota reset.)*
