# Visual Realism Implementation Matrix (`VR-01`–`VR-30`)

Actual repository inventory verified `2026-12-28` (**no generic placeholders**):
- **Preloader (`cinematics/engineering-journey/`):** Blender Python (`Eevee` / `Cycles` CPU ref) + future FFmpeg *(not installed locally)*.
- **Arch View (`EI-02`, `#about`):** `ArchitecturalExperience.tsx` → preserved `exhibition-entrance/` (R3F `frameloop="demand"`) + `SVGExhibitionScene`.
- **HP-01 `#home`:** `HeroSection.tsx` → `ResonanceFieldViewer.tsx` (R3F `24×24` instanced rods + `PMREM`) + SVG fallback.
- **HP-02 `#about`:** `ManifestoSection.tsx` → `ShowcaseScaleGrid` (DOM/SVG/GSAP).
- **HP-03 `#exhibition`:** `ExhibitionCategories.tsx` → `EngineeringIllustrationViewer.tsx` (single R3F viewport, `EngineeringEcosystem` + 7 lazy-loaded scenes, **9/9** material modules sharing **7** `128×128` `NoColorSpace` texture pairs).
- **HP-04 `#projects`:** `FeaturedProjects.tsx` (HTML/CSS gallery).
- **HP-05 `#innovators`:** `LeadershipMessage.tsx` (HTML/CSS/GSAP editorial).
- **HP-06 `#programme`:** `ProgrammeTimeline.tsx` (Pure CSS/HTML Swiss broadsheet).
- **HP-07 `#gallery`:** `GalleryPreviewSection.tsx` (HTML/CSS collage).

Legend: `IMPLEMENTED AND VERIFIED` · `IMPLEMENTED, VISUAL TEST PENDING` · `PRESET READY FOR FUTURE MODULE` · `NOT APPLICABLE` · `BLOCKED` · `NOT IMPLEMENTED`

| ID | Technique | Preloader (Blender) | Arch View (`EI-02`) | HP-01 (`ResonanceField`) | HP-03 (`EngineeringViewer`) | HP-02 / 04–07 (DOM/SVG/CSS) |
|---|---|---|---|---|---|---|
| `VR-01` | Procedural Noise | `IMPLEMENTED, VISUAL TEST PENDING` | Existing PBR | `NOT APPLICABLE` | `IMPLEMENTED, VISUAL TEST PENDING` | `NOT APPLICABLE` |
| `VR-02` | Normal Mapping | `IMPLEMENTED, VISUAL TEST PENDING` | `NOT APPLICABLE` | `NOT APPLICABLE` | `IMPLEMENTED, VISUAL TEST PENDING` (`9/9`) | `NOT APPLICABLE` |
| `VR-03` | Roughness Mapping | `IMPLEMENTED, VISUAL TEST PENDING` | Existing PBR | Existing satin PBR | `IMPLEMENTED, VISUAL TEST PENDING` (`9/9`) | `NOT APPLICABLE` |
| `VR-04` | Ambient Occlusion | `IMPLEMENTED, VISUAL TEST PENDING` | Grounded plane | Soft shading | `IMPLEMENTED, VISUAL TEST PENDING` (`frames=1`) | CSS paper shadows |
| `VR-05` | HDRI / Env Lighting | `IMPLEMENTED, VISUAL TEST PENDING` (`5` profiles) | Studio env | `PMREM` softbox | `Lightformer` (`frames=1`) | `NOT APPLICABLE` |
| `VR-06` | Soft Shadows | `IMPLEMENTED, VISUAL TEST PENDING` | Tier `1024` | Soft directional | Bounded frustum | Hairline elevation |
| `VR-07` | Ray Tracing | `BLOCKED` (no Blender) | `NOT APPLICABLE` | `NOT APPLICABLE` | `NOT APPLICABLE` | `NOT APPLICABLE` |
| `VR-08` | Particle Systems | `PRESET READY FOR FUTURE MODULE` | `NOT APPLICABLE` | `NOT APPLICABLE` | Kept clean | `NOT APPLICABLE` |
| `VR-09` | Motion Blur | `BLOCKED` (no Blender) | `NOT APPLICABLE` | Crisp spring | Crisp RAF | Crisp CSS/GSAP |
| `VR-10` | Color Grading | `IMPLEMENTED, VISUAL TEST PENDING` (`AgX`) | ACESFilmic | ACESFilmic | ACESFilmic | `tokens.css` (`IMPLEMENTED AND VERIFIED`) |
| `VR-11` | High-Poly Geometry | `PRESET READY FOR FUTURE MODULE` (`LOD`) | Preserved | `NOT APPLICABLE` | `IMPLEMENTED, VISUAL TEST PENDING` | `NOT APPLICABLE` |
| `VR-12` | PBR Textures | `IMPLEMENTED, VISUAL TEST PENDING` (`23` specs) | Preserved | Satin PBR | `IMPLEMENTED, VISUAL TEST PENDING` (`9/9`) | `NOT APPLICABLE` |
| `VR-13` | Volumetric Streams | `IMPLEMENTED, VISUAL TEST PENDING` (`6` profiles) | `NOT APPLICABLE` | `NOT APPLICABLE` | Linear fog only | `NOT APPLICABLE` |
| `VR-14` | Displacement | `IMPLEMENTED, VISUAL TEST PENDING` (protected flats) | `NOT APPLICABLE` | `NOT APPLICABLE` | Normal/bump only | `NOT APPLICABLE` |
| `VR-15` | Micro Beveling | `IMPLEMENTED, VISUAL TEST PENDING` (`6` scales) | Preserved | `NOT APPLICABLE` | `RoundedBoxGeometry` | Crisp CSS borders |
| `VR-16` | Anisotropy | `IMPLEMENTED, VISUAL TEST PENDING` | `NOT APPLICABLE` | `NOT APPLICABLE` | Directional brushed maps | `NOT APPLICABLE` |
| `VR-17` | Global Illumination | `BLOCKED` (no Blender; `EEVEE_APPROX` ready) | `PMREM` fill | `PMREM` fill | `PMREM` + hemisphere | `NOT APPLICABLE` |
| `VR-18` | SSR / Probes | `IMPLEMENTED, VISUAL TEST PENDING` (`6` zones) | Shared env | Shared `PMREM` | Shared `<Environment>` | `NOT APPLICABLE` |
| `VR-19` | Depth of Field | `IMPLEMENTED, VISUAL TEST PENDING` (`14` targets) | `NOT APPLICABLE` | `NOT APPLICABLE` | Disabled (crisp UI) | `NOT APPLICABLE` |
| `VR-20` | Subsurface Scattering | `PRESET READY FOR FUTURE MODULE` (`EI-22`/`23`) | `NOT APPLICABLE` | `NOT APPLICABLE` | `NOT APPLICABLE` | `NOT APPLICABLE` |
| `VR-21` | Transmission & Refraction | `IMPLEMENTED, VISUAL TEST PENDING` (`8` optical) | `NOT APPLICABLE` | `NOT APPLICABLE` | Clearcoat + clean `labGlass` | `NOT APPLICABLE` |
| `VR-22` | Contact Shadows | `IMPLEMENTED, VISUAL TEST PENDING` (`12` pairs) | Grounded plane | Soft shading | `ContactShadows` (`frames=1`) | CSS elevation |
| `VR-23` | Micro Scratches | `IMPLEMENTED, VISUAL TEST PENDING` (`7` presets) | `NOT APPLICABLE` | `NOT APPLICABLE` | `IMPLEMENTED, VISUAL TEST PENDING` (`9/9`) | `NOT APPLICABLE` |
| `VR-24` | Fresnel Reflections | `IMPLEMENTED, VISUAL TEST PENDING` (native BSDF) | Native PBR | Native PBR | Native PBR | `NOT APPLICABLE` |
| `VR-25` | Physical Light Falloff | `IMPLEMENTED, VISUAL TEST PENDING` | Native | Native | `0` point lights | `NOT APPLICABLE` |
| `VR-26` | Camera Inertia | `IMPLEMENTED, VISUAL TEST PENDING` (`AUTO_CLAMPED`) | Preserved | Reduced-motion | Single-owner quaternion | `NOT APPLICABLE` |
| `VR-27` | Secondary Motion | `PRESET READY FOR FUTURE MODULE` | `NOT APPLICABLE` | Spring physics | Deterministic linkages | `NOT APPLICABLE` |
| `VR-28` | Fluid Simulation | `IMPLEMENTED, VISUAL TEST PENDING` (Option B) | `NOT APPLICABLE` | `NOT APPLICABLE` | Fragment water shader | `NOT APPLICABLE` |
| `VR-29` | Physical Kinematics | `IMPLEMENTED AND VERIFIED` (offline math/IK) | Preserved | Spring sim | `rollingWheelAngle` | `NOT APPLICABLE` |
| `VR-30` | Temporal Anti-Aliasing | `BLOCKED` (no Blender renders) | `demand` + DPR | Adaptive DPR | Adaptive DPR + mipmaps + pause | Crisp SVG/CSS |
