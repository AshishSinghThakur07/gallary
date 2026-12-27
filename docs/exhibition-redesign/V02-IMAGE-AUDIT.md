# V02 — Global Image Asset Audit

Audit of existing assets in `public/images/` across the seven homepage sections:

| Asset | Size | Action | Destination |
|---|---|---|---|
| `hero-exhibition-placeholder.jpg` | `629 kB` | **RECREATE IN 3D** on S01; **KEEP** on S07/Gallery | S01 replaced by `HeroPavilionStage`; kept as preload poster & studio photo |
| `manifesto-curiosity-placeholder.jpg` | `667 kB` | **KEEP** (calibrated) | S02 Curiosity pillar, S04 Solar project, S07 plate |
| `manifesto-creativity-placeholder.jpg` | `608 kB` | **KEEP** (calibrated) | S02 Creativity pillar, S04 Charcoal series, S07 plate |
| `category-technology-placeholder.jpg` | `665 kB` | **RECREATE IN 3D** on S03; **KEEP** on S04/Gallery | S03 Technology stall (`CategoryStallsScene`) |
| `category-environment-placeholder.jpg` | `721 kB` | **RECREATE IN 3D** on S03; **KEEP** on S04/Gallery | S03 Environment stall (`CategoryStallsScene`) |
| `category-culture-placeholder.jpg` | `690 kB` | **RECREATE IN 3D** on S03; **KEEP** on S04/Gallery | S03 Heritage stall (`CategoryStallsScene`) |

## Photographic Policy
- Zero fabricated portraits of students or leadership.
- Zero AI-generated replacements for project exhibits.
- Consistent warm matte calibration via `EditorialImage` (`contrast-[1.03] saturate-[0.94]`).
