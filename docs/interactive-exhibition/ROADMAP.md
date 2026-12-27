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

