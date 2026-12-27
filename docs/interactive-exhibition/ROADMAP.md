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

