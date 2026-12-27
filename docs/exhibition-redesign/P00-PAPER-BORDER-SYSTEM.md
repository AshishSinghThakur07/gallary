# Paper Border Design System (`src/components/paper/`)

Unified tactile museum-catalogue boundary system connecting all seven sections without repetitive zigzag borders.

## Components
- `PaperSection.tsx` — Semantic band wrapper with grain overlay and fixed-header scroll offsets.
- `PaperEdge.tsx` — Organic SVG silhouettes: `torn`, `deckled`, `folded`, `layered`, `straight`, `perforated`.
- `PaperTexture.tsx` — Static subtle grain bound to `--texture-paper`.
- `PaperFrame.tsx` — Matte print mount (`layered`, `foldedCorner`, `ivory` / `white` / `navy`).
- `PaperDivider.tsx`, `ExhibitionStamp.tsx`, `SectionChapter.tsx`.

## Boundary Progression Matrix
| Boundary | Variant | Surface Transition |
|---|---|---|
| S01 → S02 | `torn` | Ivory printed ribbon → Deep Navy manifesto |
| S02 → S03 | `layered` | Warm Ivory → Pure White zone index |
| S03 → S04 | `straight` | Pure White → Warm Ivory exhibit gallery |
| S04 → S05 | `torn` (`flipX`) | Warm Ivory → Deep Navy collectives |
| S05 → S06 | `folded` | Ivory Subtle → Warm Ivory programme |
| S06 → S07 | `torn` | Warm Ivory → Deep Navy memory wall |
| S07 → Footer | `perforated` | Signature Orange ticket → Grand Footer |
