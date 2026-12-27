# V06 — Section 04: Innovation on Display (`#projects`)

- Enters from S03 through a `straight` printed edge (`#FFFFFF → #F7F4EC`).
- Native horizontal CSS scroll-snap exhibit gallery (`data-project-slide` on snap container, `data-project-card` inside `EditorialProjectCard`).
- Each exhibit sits inside a `PaperFrame` museum sheet with `ExhibitionStamp`, authentic project photography, Previous/Next + keyboard navigation, and direct link to `/projects/:projectId`.
- Adds an on-demand lazy **3D Podium** modal (`ProjectPodiumModal.tsx`, `3.07 kB` chunk) loaded strictly when a visitor requests it — zero idle WebGL cost on S04.
