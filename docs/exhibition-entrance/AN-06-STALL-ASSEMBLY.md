# AN-06 — Cinematic Exhibition Stall Assembly

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-06-STALL-ASSEMBLY.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Architectural Stall System

```text
ExhibitionStalls (shares 8 disposed PBR materials across all 6 booths)
├── ExhibitionBooth-A  (rear, engineering-studio, height 1.88)
├── ExhibitionBooth-B  (rear, open-pavilion,      height 1.88)
├── ExhibitionBooth-C  (rear, discovery-booth,    height 1.88)
├── ExhibitionBooth-D  (front, discovery-booth,   height 1.18, red accent)
├── ExhibitionBooth-E  (front, open-pavilion,     height 1.18)
├── ExhibitionBooth-F  (front, engineering-studio,height 1.18)
└── ExhibitionEntranceGateway (z = +5.04, clearance 2.15, span 3.16)
```

Front row booths (`D–F`) deliberately use a lower architectural height (`1.18` vs `1.88`) and lower backwall (`62%` height) so the `[+X, +Y, +Z]` isometric camera maintains unobstructed sightlines into both front and rear exhibition rows.

## 2. Booth Variants (`stallConfig.ts`)

- **`open-pavilion` (B, E):** 4 dark industrial pillars, rear Warm Ivory wall + empty display panel, thin overhead beam frame, elevated pedestal (`0.84 × 0.72 × 0.72`).
- **`engineering-studio` (A, F):** Rear wall + partial left-side fin (keeps `+X` isometric side open), horizontal display counter (`0.86 × 0.48 × 0.38`) + low engineering platform (`1.06 × 0.38 × 0.78`).
- **`discovery-booth` (C, D):** Rear wall + open-frame 4-slat partial canopy (never opaque roof), standard display pedestal (`0.88 × 0.56 × 0.68`).

## 3. Entrance Gateway (`EntranceGateway.tsx`)

Seated flush atop the AN-05 `EntranceThreshold` ivory tread (`y = 0.25`, `z = +5.04`): two dark industrial columns (`0.16 × 2.15 × 0.18`), a thin Warm Ivory overhead portal beam (`3.46 × 0.14 × 0.24`, reserved surface for AN-12 branding), and a restrained Signature Orange fascia inlay.

## 4. Exhibit Attachment Contract (`EXHIBIT_ATTACHMENTS`)

Precomputed in `utils/stallGeometry.ts` for AN-07 scientific exhibits and AN-08 robotic assembly:
- `mainExhibitWorldPos` (exact center of each booth's pedestal top surface)
- `surfaceY`
- `rotationY`
- `maxObjectSize` (`[w, h, d]` guaranteeing clearance beneath overhead beams)
- `displayPanelWorldPos`

## 5. GSAP Construction Timeline (`0.00–0.80s` local / `1.00–1.80s` global)

Spatial wave order: rear row (`A–C`) first, front row (`D–F`) next.
- Pillars rise grounded (`0.00–0.23s`, `power2.out`)
- Partition walls & panels (`0.10–0.35s`, `power3.out`)
- Overhead frames (`0.23–0.48s`, `power2.inOut`)
- Partial canopy slats (`0.30–0.53s`, `power3.out`)
- Display counters & pedestals (`0.38–0.63s`, `power3.out`)
- Entrance gateway (`0.45–0.72s`, `power2.out` + `power2.inOut`)
- Restrained accents (`0.62–0.80s`, `sine.inOut`)

## 6. Quality Profiles (`STALL_QUALITY_DETAILS`)

- `HIGH` / `BALANCED`: Complete pillars, walls, side fins, canopy slats, counters, empty display panels, accents, shadows enabled.
- `LOW`: Essential pillars, rear panels, overhead frames, pedestals, accents; side fins, canopy slats, counters, panels, and shadows omitted.

## 7. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/config/stallConfig.ts`
- `src/components/motion/exhibition-entrance/utils/stallGeometry.ts`
- `src/components/motion/exhibition-entrance/animation/stallAssemblyTimeline.ts`
- `src/components/motion/exhibition-entrance/scene/stalls/ExhibitionBooth.tsx`
- `src/components/motion/exhibition-entrance/scene/stalls/EntranceGateway.tsx`
- `src/components/motion/exhibition-entrance/scene/stalls/ExhibitionStalls.tsx`
- `docs/exhibition-entrance/AN-06-STALL-ASSEMBLY.md`

**Modified:**
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx` (`Play BP → Platform → Stalls`, `Play Stalls Only`, `Complete Pavilion`, `Reset`, `Slow 0.22×`)
- `src/components/motion/exhibition-entrance/index.ts`

## 8. Verification & Readiness

- TypeScript & targeted ESLint results reported in the final response.
- **No production build (`npm run build`) executed** per AN-06 policy.
- Live WebGL visual inspection available at **`http://localhost:5173/style-guide`** (DEV only); built-in webview browser remained disconnected after the earlier restart, so no screenshot claim is made.
- Provisional values: booth heights (`rear: 1.88`, `front: 1.18`), gateway clearance (`2.15`), and variant assignments (`BOOTH_VARIANT_MAP`).
- **AN-07 Readiness:** **READY FOR AN-07** (Scientific & Technological Exhibits mounted directly on `EXHIBIT_ATTACHMENTS`).
