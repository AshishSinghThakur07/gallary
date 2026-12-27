# Seven-Section SPA Routing & Anchor Migration

## Primary Anchors (`src/config/navigation.ts`)
1. `/#home` — The Grand Entrance
2. `/#about` — Ideas Beyond Boundaries
3. `/#exhibition` — Explore the Exhibition
4. `/#projects` — Innovation on Display
5. `/#innovators` — Minds Behind the Ideas
6. `/#programme` — A Day of Discovery
7. `/#gallery` — Moments, Memories & Invitation

## Route Table (`src/App.tsx`)
- `/` → `FoundationHomePage` (exact 7 `<section>` landmarks)
- `/about` → `<Navigate to="/#about" replace />`
- `/exhibition` → `<Navigate to="/#exhibition" replace />`
- `/programme` → `<Navigate to="/#programme" replace />`
- `/projects`, `/projects/:projectId` → preserved full directory & detail views
- `/gallery` → preserved full gallery view
- `/visit` → preserved visitor details & FAQs
- `/style-guide` → preserved design-system reference

## Active Section Tracking
Implemented via `src/hooks/useActiveSection.ts` (`IntersectionObserver`) driving underline highlights in both `GlobalHeader` and `FullscreenMenu` with zero route-transition curtain flashes on `/`.
