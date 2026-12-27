# RRGI EXHIBITION 2026 — Interactive 3D Exhibition Experience
## 20-Prompt Implementation Roadmap

Instead of displaying a static 3D stall whenever a visitor selects a category, transform the **“Seven Disciplines. One Future.”** section into a fully controllable, cinematic 3D exhibition walkthrough.

The visual quality should match the approved cinematic preloader, while making this section interactive so visitors can explore each engineering discipline at their own pace.

## 01. Final Exhibition Themes

| Zone | Theme | Main 3D Showcase | Featured Animation |
|---|---|---|---|
| 01 | Computing & AI | Computer workstation, processor and server rack | Data processing and CPU assembly |
| 02 | Robotics & Mechatronics | Industrial robotic arm and conveyor | Automated pick-and-place operation |
| 03 | Mechanical Engineering | Engine assembly and mechanical gears | Engine operation and exploded assembly |
| 04 | Electronics & Communication | PCB, microcontroller and antenna | Circuit activation and signal transmission |
| 05 | Civil Engineering | Bridge and architectural structure | Structural assembly and load demonstration |
| 06 | Biotechnology & Healthcare | DNA model, microscope and laboratory equipment | DNA rotation and microscope exploration |
| 07 | Energy & Sustainability | Wind turbine, solar panels and EV charging station | Renewable energy generation and distribution |

These are proposed showcase models. They can be adjusted according to the actual student projects and engineering departments participating in the exhibition.

## 02. Target Interactive Experience

The existing left-side navigation and right-side 3D viewport should remain the foundation of the section.

When a visitor selects **Robotics & Mechatronics**, for example:

- The camera smoothly travels toward the robotics stall.
- The stall becomes the primary focus.
- Its physical signage becomes clearly readable.
- The robotic arm performs its mechanical demonstration.
- The visitor can pause, resume, replay, rotate or zoom.
- Selecting another theme smoothly redirects the camera to the next stall.

All seven stalls should exist within one connected exhibition environment, rather than seven disconnected 3D scenes.

### Recommended Animation Timing

| Interaction | Duration |
|---|---:|
| Initial section reveal | 1.2 seconds |
| Camera transition between stalls | 1.4–2.0 seconds |
| Stall focus and settling | 0.4 seconds |
| Individual engineering demonstration | 6–10 seconds |
| Reset camera | 0.8–1.2 seconds |
| Information panel transition | 0.3–0.5 seconds |
| Full exhibition guided tour | Approximately 70–90 seconds |
| Fullscreen transition | 0.4 seconds |

Individual demonstrations should play once when selected and then remain in a meaningful final state. Visitors can replay them whenever they want.

---

# PHASE 01 — Architecture & Visual Foundation

## Prompt 01 — Existing Section Audit & Interactive Architecture

**Objective:** Establish the technical foundation without breaking the existing website or preloader.

Implementation scope:

- Audit the existing exhibition theme section.
- Inspect the current 3D scene and stall components.
- Identify reusable preloader geometry, materials, lighting and branding.
- Replace the six generic themes with the seven engineering themes.
- Create a centralized exhibition configuration.
- Define camera positions for every stall.
- Establish a shared animation controller.
- Create independent playback states for each demonstration.
- Separate preloader-specific logic from interactive exhibition logic.
- Preserve all unrelated website sections.

**Expected result:** A maintainable architecture supporting seven interactive exhibition stalls.

## Prompt 02 — Premium Exhibition Layout & Responsive Section Redesign

**Objective:** Refine the existing section into a premium interactive engineering gallery.

Implementation scope:

- Update the heading to **Seven Disciplines. One Future.**
- Retain the numbered left-side navigation.
- Refine active, hover and inactive states.
- Create a premium architectural viewport.
- Improve typography and spacing.
- Add active zone identification.
- Add a minimal exhibition description panel.
- Create responsive desktop, tablet and mobile layouts.
- Preserve the website's existing design language.
- Remove unnecessary borders and decorative clutter.

**Expected result:** A clean, editorial exhibition interface with a large cinematic 3D viewport.

## Prompt 03 — Shared Seven-Stall 3D Exhibition Environment

**Objective:** Create one connected exhibition environment containing all seven engineering disciplines.

Implementation scope:

- Reuse the approved preloader's architectural design.
- Create seven individually identifiable stalls.
- Maintain consistent structural dimensions.
- Design realistic exhibition pathways.
- Add physical signage and branded counters.
- Position exhibits for unobstructed camera access.
- Create an exhibition overview camera.
- Define collision-safe camera paths.
- Maintain navy, ivory and orange branding.
- Use reusable geometry and shared materials.

**Expected result:** A complete virtual engineering exhibition that visitors can explore interactively.

## Prompt 04 — Cinematic Background, Lighting & Materials

**Objective:** Achieve the same premium visual quality as the refined preloader.

Implementation scope:

- Replace the black background with a seamless studio environment.
- Remove visible floor boundaries.
- Introduce soft architectural lighting.
- Improve contact shadows.
- Refine PBR materials.
- Add subtle structural bevels.
- Improve environmental reflections.
- Correct overexposed white surfaces.
- Enhance signage readability.
- Implement adaptive rendering quality.

**Expected result:** A professionally rendered exhibition environment without generic AI-generated aesthetics.

---

# PHASE 02 — Seven Engineering Stall Demonstrations

## Prompt 05 — Zone 01: Computing & AI

**Demonstration duration:** 8 seconds.

Design a realistic computing exhibition stall containing a motherboard, processor, workstation and server infrastructure.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the computing workstation |
| 1.5–3s | Processor and motherboard details become visible |
| 3–4.5s | CPU assembly demonstration |
| 4.5–6s | Controlled server status indicators activate |
| 6–8s | Camera reveals the complete computing stall |

Include realistic hardware geometry, cooling components, processor sockets, physical branding and restrained data visualization.

Avoid floating code, random binary text and excessive holographic effects.

**Stall signage:** COMPUTING & AI

## Prompt 06 — Zone 02: Robotics & Mechatronics

**Demonstration duration:** 10 seconds.

Reuse and enhance the existing industrial robotic arm from the cinematic preloader.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the robotic workstation |
| 1.5–3s | Robot approaches the pickup station |
| 3–4s | Gripper accurately picks up the component |
| 4–6s | Controlled robotic transfer |
| 6–7.5s | Precision component placement |
| 7.5–9s | Gripper releases and arm retracts |
| 9–10s | Final mechanical showcase |

Include inverse kinematics, coordinated joint movement, realistic gripping and collision-free object attachment.

**Stall signage:** ROBOTICS & MECHATRONICS

## Prompt 07 — Zone 03: Mechanical Engineering

**Demonstration duration:** 9 seconds.

Create a detailed mechanical engineering stall featuring an engine assembly, piston mechanism and gear transmission.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the engine |
| 1.5–3s | Controlled exploded-view assembly |
| 3–4.5s | Components return to their correct positions |
| 4.5–7s | Crankshaft, pistons and gears operate |
| 7–9s | Camera reveals the complete mechanical system |

Use realistic mechanical relationships between rotating gears, crankshafts and reciprocating pistons.

Do not animate disconnected components randomly.

**Stall signage:** MECHANICAL ENGINEERING

## Prompt 08 — Zone 04: Electronics & Communication

**Demonstration duration:** 8 seconds.

Create an electronics workstation containing a PCB, microcontroller, antenna, electronic components and a small communication module.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the circuit board |
| 1.5–3s | Electronic components become clearly visible |
| 3–4.5s | Power and circuit indicators activate |
| 4.5–6s | Conceptual signal transmission demonstration |
| 6–8s | Camera reveals the complete electronics workstation |

Use restrained signal visualization and realistic PCB geometry.

Clearly distinguish conceptual signal graphics from actual physical components.

**Stall signage:** ELECTRONICS & COMMUNICATION

## Prompt 09 — Zone 05: Civil Engineering

**Demonstration duration:** 9 seconds.

Design a civil engineering stall containing a structural bridge model, building framework and architectural infrastructure.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the architectural model |
| 1.5–3s | Foundation and structural supports appear |
| 3–5s | Bridge components assemble |
| 5–7s | Illustrative structural load distribution |
| 7–9s | Complete infrastructure reveal |

Include realistic beams, columns, foundations, bridge supports and construction materials.

Any load visualization must be identified as illustrative unless backed by an actual engineering simulation.

**Stall signage:** CIVIL ENGINEERING

## Prompt 10 — Zone 06: Biotechnology & Healthcare

**Demonstration duration:** 8 seconds.

Design a premium biotechnology laboratory stall containing a microscope, DNA double-helix model, sample containers and biomedical equipment.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the laboratory |
| 1.5–3s | Microscope focusing mechanism demonstration |
| 3–5s | Controlled DNA double-helix rotation |
| 5–6.5s | Biological structure visualization |
| 6.5–8s | Complete laboratory showcase |

Use scientifically recognizable biological structures and realistic laboratory equipment.

Avoid exaggerated sci-fi medical interfaces and unsupported medical claims.

**Stall signage:** BIOTECHNOLOGY & HEALTHCARE

## Prompt 11 — Zone 07: Energy & Sustainability

**Demonstration duration:** 9 seconds.

Create a sustainable engineering stall featuring wind turbines, solar panels, energy storage and an EV charging model.

Animation sequence:

| Time | Animation |
|---|---|
| 0–1.5s | Camera approaches the renewable energy model |
| 1.5–3s | Wind turbine begins rotating |
| 3–4.5s | Solar panel orientation demonstration |
| 4.5–6.5s | Illustrative energy distribution |
| 6.5–7.5s | Energy storage and charging indicators |
| 7.5–9s | Complete sustainability showcase |

Use realistic turbine movement, physical solar panel geometry and restrained energy-flow visualization.

**Stall signage:** ENERGY & SUSTAINABILITY

---

# PHASE 03 — Interactive Animation & User Controls

## Prompt 12 — Advanced Cinematic Camera Controller

**Objective:** Create seamless camera movement between all seven stalls.

Implementation scope:

- Physical camera dolly-in and dolly-out.
- Smooth stall-to-stall transitions.
- Spline-based camera paths.
- Quaternion-based camera orientation.
- Continuous target tracking.
- Controlled acceleration and deceleration.
- Responsive field of view.
- Camera collision avoidance.
- Automatic framing based on stall dimensions.
- Interruptible camera transitions.
- Smooth return to exhibition overview.

Use Three.js, GSAP and React Three Drei where appropriate.

**Expected result:** Camera movement that feels like a professionally operated cinematic camera.

## Prompt 13 — Master Animation Controller & State Machine

**Objective:** Establish deterministic and fully controllable animation playback.

Create a centralized animation system supporting:

```text
IDLE
INITIALIZING
READY
TRANSITIONING
PLAYING
PAUSED
COMPLETED
RESETTING
TOUR_MODE
MANUAL_MODE
FALLBACK
```

Implementation scope:

- Play.
- Pause.
- Resume.
- Replay.
- Restart.
- Timeline seeking.
- Playback speed.
- Animation cancellation.
- Safe stall switching.
- Deterministic final states.
- Resource cleanup.
- One authoritative animation clock.

Use GSAP timelines without conflicting animation loops.

**Expected result:** Every stall demonstration can be controlled independently without animation glitches.

## Prompt 14 — Premium Playback Control Panel

**Objective:** Give visitors complete control over the 3D exhibition experience.

Design a minimal control bar inside or below the viewport.

| Control | Function |
|---|---|
| Play/Pause | Control active demonstration |
| Replay | Restart current demonstration |
| Previous | Navigate to previous stall |
| Next | Navigate to next stall |
| Zoom In | Approach the exhibit |
| Zoom Out | Reveal more of the environment |
| Reset View | Restore default camera |
| Fullscreen | Expand the exhibition viewport |
| Speed | 0.5×, 1×, 1.5×, 2× |
| Progress | Scrub through the demonstration |

Use clean icons, subtle tooltips, accessible touch targets and restrained hover animations.

Do not design the interface like a gaming dashboard.

**Expected result:** A professional interactive exhibition viewer.

## Prompt 15 — Manual 3D Exploration & Camera Interaction

**Objective:** Allow visitors to explore stalls beyond the predefined cinematic camera angles.

Implementation scope:

- Drag to rotate.
- Scroll to zoom when the viewer is actively engaged.
- Pinch to zoom on mobile.
- Controlled orbit.
- Limited vertical rotation.
- Camera distance constraints.
- Smooth damping.
- Collision-safe movement.
- Automatic cinematic camera disengagement during manual interaction.
- Smooth restoration of the cinematic camera.

Use Drei CameraControls or an equivalent compatible camera-control system.

Do not allow manual controls to fight the GSAP camera timeline.

**Expected result:** Visitors can inspect each engineering model from different perspectives.

## Prompt 16 — Automatic Guided Exhibition Tour

**Objective:** Create an optional cinematic tour of all seven engineering disciplines.

Implementation scope:

- Add a **Start Guided Tour** control.
- Begin with the complete exhibition overview.
- Visit all seven stalls sequentially.
- Play each engineering demonstration.
- Update the active navigation item automatically.
- Display the corresponding stall information.
- Use smooth camera transitions.
- Allow pause, resume and exit.
- Return to the exhibition overview after completion.

Suggested total duration: **70–90 seconds**, depending on the final demonstration and transition timings.

The guided tour must be initiated by the visitor, not automatically forced.

**Expected result:** A complete virtual exhibition walkthrough comparable to a short engineering showcase film.

## Prompt 17 — Dynamic Stall Information & Physical Branding

**Objective:** Synchronize the selected theme, physical signage and website information.

Implementation scope:

- Centralized stall names.
- Zone identifiers.
- Physical 3D signage.
- Engineering discipline descriptions.
- Relevant project categories.
- Exhibit model labels.
- Active demonstration status.
- Smooth text transitions.
- Optional interactive hotspots.
- Contextual engineering explanations.

Use the exact seven approved theme names throughout the section.

Avoid floating labels that obscure the engineering models.

**Expected result:** An educational and visually coherent exhibition experience.

---

# PHASE 04 — Production Refinement

## Prompt 18 — Mobile, Tablet & Accessibility Optimization

**Objective:** Deliver an equally polished experience across devices.

Implementation scope:

- Dedicated mobile camera compositions.
- Horizontal scrollable theme navigation where appropriate.
- Responsive 3D viewport.
- Touch-friendly playback controls.
- Pinch and drag interaction.
- Reduced-motion support.
- Keyboard navigation.
- Accessible button labels.
- Static fallback for unsupported devices.
- Fullscreen mobile exploration.
- Prevention of accidental page-scroll capture.

Maintain readable branding and avoid cropping important exhibit geometry.

**Expected result:** A responsive and accessible virtual exhibition.

## Prompt 19 — WebGL Performance & Animation Smoothness

**Objective:** Ensure seven animated stalls do not create an unnecessarily heavy website.

Implementation scope:

- Shared geometries and materials.
- Instanced meshes where appropriate.
- Lazy-loaded demonstration assets.
- Compressed GLB models.
- Optimized textures.
- Adaptive device pixel ratio.
- Frustum culling.
- Selective shadow rendering.
- Demand-based rendering while idle.
- Pause offscreen demonstrations.
- Stop unnecessary animation loops.
- Shader compilation and asset preloading.
- GPU resource disposal.
- Frame pacing analysis.

Target:

| Device | Performance target |
|---|---|
| High-end desktop | Stable 60 FPS |
| Mainstream laptop | 45–60 FPS |
| Mobile | 30–60 FPS |
| Low-end device | Stable 30 FPS or lightweight fallback |

Do not keep all seven demonstrations running simultaneously.

**Expected result:** Smooth interaction with controlled CPU, GPU and memory usage.

## Prompt 20 — Final Cinematic Polish & Production Verification

**Objective:** Complete the final production-quality review of the entire interactive exhibition.

Implementation scope:

- Review all seven engineering models.
- Verify every demonstration timeline.
- Validate mechanical movement.
- Inspect camera transitions.
- Correct clipping and visual artifacts.
- Verify all playback controls.
- Test rapid theme switching.
- Test fullscreen behavior.
- Verify guided tour playback.
- Inspect desktop and mobile layouts.
- Validate accessibility.
- Measure rendering performance.
- Remove generic AI-style visual effects.
- Run lint, type checking, tests and production build.
- Document known limitations.

Capture screenshots and recordings of every stall demonstration.

Do not declare completion based solely on successful compilation.

**Expected result:** A production-ready interactive 3D engineering exhibition.

---

# Recommended Rich Library Stack

| Library | Purpose | Priority |
|---|---|---|
| Three.js | Core 3D rendering | Mandatory |
| React Three Fiber | React-based scene architecture | Mandatory |
| React Three Drei | Camera, environment and geometry utilities | Mandatory |
| GSAP | Master animation timelines | Mandatory |
| @gsap/react | Animation lifecycle management | High |
| CameraControls | Interactive camera movement | High |
| Troika Three Text | Sharp physical 3D typography | High |
| React Three Postprocessing | Cinematic rendering refinement | High |
| Lucide React | Playback control icons | Recommended |
| Zustand | Shared interactive state | Conditional |
| Meshopt | 3D model optimization | Conditional |
| Draco | Geometry compression | Conditional |
| KTX2 | Texture compression | Conditional |
| Three Mesh BVH | Advanced collision detection | Optional |
| React Three Rapier | Physics-based demonstrations | Optional |

Reuse compatible libraries from the existing preloader before installing additional dependencies.

# Final Implementation Roadmap

| Phase | Prompts | Responsibility |
|---|---|---|
| Phase 01 | P01–P04 | Architecture and visual foundation |
| Phase 02 | P05–P11 | Seven individual engineering demonstrations |
| Phase 03 | P12–P17 | Camera, playback and interactive controls |
| Phase 04 | P18–P20 | Optimization, accessibility and verification |

## Strict Global Requirements for All 20 Prompts

- Preserve the approved cinematic preloader.
- Do not modify unrelated homepage sections.
- Maintain consistent RRGI EXHIBITION 2026 branding.
- Use realistic engineering models instead of primitive placeholders.
- Avoid pure black backgrounds and visible floor boundaries.
- Use smooth, interruptible camera movement.
- Never force visitors to complete a demonstration.
- Eliminate excessive neon, particles, holograms and generic AI aesthetics.
- Prioritize physical realism, visual clarity and smoothness.
- Complete verification after every implementation prompt.

**The central design decision is to use one connected 3D exhibition environment with seven independently controllable demonstrations.** This preserves the visual identity of your preloader while turning the exhibition section into an interactive engineering museum.

The exact models, camera coordinates, library compatibility and performance budgets will need to be validated against your existing codebase during Prompt 01.
