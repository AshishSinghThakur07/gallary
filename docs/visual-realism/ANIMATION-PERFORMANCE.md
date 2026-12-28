# Animation Performance Report (`AR-15`)

## Lifecycle & Offscreen Suspension (Code-Verified)
- **`HP-01` (`ResonanceFieldViewer.tsx`):** Instanced `24×24` rods (`14`/`20` segs), `PMREM` baked once, SVG fallback.
- **`EI-02` (`ArchitecturalExperience.tsx`):** Preserved `exhibition-entrance/` with `frameloop="demand"`, `IntersectionObserver` preload/play suspension, tab-hidden pause, reduced-motion static SVG poster.
- **`HP-03` (`EngineeringIllustrationViewer.tsx`):** Single persistent WebGL viewport pausing cleanly when scrolled out of view (`isVisibleNow`) or tab-hidden (`isTabHidden`); `7` discipline scenes lazily loaded; `<Environment frames={1}>` and `<ContactShadows frames={1}>` baked once.
- **`HP-02`, `HP-04`–`HP-07`:** Lightweight DOM/CSS/GSAP (zero extra WebGL contexts).

## Measured Results vs Targets (No Fabricated Metrics)
| Metric | Target | Measured | Status |
|---|---|---|---|
| Desktop FPS | `~60 FPS` (`16.67 ms`) | Not measured | `UNVERIFIED` |
| Mobile FPS | `>= 30 FPS` (`33.33 ms`) | Not measured | `UNVERIFIED` |
| `LCP` | `< 2.5s` | Not measured | `UNVERIFIED` |
| `CLS` | `< 0.1` | Not measured | `UNVERIFIED` |
| `INP` | `< 200 ms` | Not measured | `UNVERIFIED` |

*(Live browser benchmarking halted by `429 RESOURCE_EXHAUSTED` subagent quota limit earlier today.)*
