# AN-05 — Isometric Exhibition Platform Assembly

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-05-PLATFORM-ASSEMBLY.md`  
**Date:** 2026-12-27  
**Status:** Completed (integrated into dev-only `/style-guide` preview; public `BrandedEntrance.tsx` untouched)

---

## 1. Platform Architecture

```text
ExhibitionPlatform (mounts inside ArchitectureGroup; owns PlatformAnimationController)
├── FoundationBase        # Layer 01 (y = 0.00–0.24) + recessed shadow seam (0.24–0.26)
├── ArchitecturalDeck     # Layer 02 (y = 0.26–0.44) Warm Ivory matte slab (beveled on HIGH)
├── ExhibitionFloor       # Layer 03 (y = 0.44–0.48) 4 modular panels flanking the aisle (unified on LOW)
├── CentralWalkway        # Layer 04a (y = 0.48–0.488) neutral inlay + hairline edge strips
├── BoothFoundations      # Layer 04b (y = 0.48–0.52) Booth A–F plinth pads + selective front trims
├── EntranceThreshold     # Layer 04c (z = +4.8..+5.72) landing plinth + ivory tread + orange reveal bar
└── PlatformEdgeDetails   # Layer 05 restrained Signature Orange side fascia inlays
```

## 2. Structural Elevations & Geometry

Aligned 1:1 with `SCENE_DIMENSIONS` (`13.6 × 9.6 × 0.48`) and `BOOTH_CONFIGS`:
- **Foundation Base:** Dark industrial (`#243354`), inset `0.22` per edge, `0.24` tall, resting flush at `y = 0`.
- **Shadow Seam Collar:** Deep Navy (`#101B35`), `0.02` reveal height (`HIGH`/`BALANCED`).
- **Architectural Deck:** Warm Ivory (`#F7F4EC`), `0.18` tall, `ExtrudeGeometry` with `0.035` bevel (`bevelSegments: 2`) on `HIGH`, crisp `BoxGeometry` on `BALANCED`/`LOW`.
- **Finished Flooring:** 4 modular matte white/ivory quadrant panels (`0.04` thick, `0.09` seam gap) framing the central walkway without z-fighting.
- **Central Walkway:** Subtle Warm Ivory Subtle (`#EFEAE0`) inlay (`width: 2.72`) with thin hairline navy-rule side strips (`#2B3B5E`).
- **Booth Foundations (A–F):** `0.04` high plinth pads (`boothFloorTop = 0.52`) directly on `BOOTH_CONFIGS` with subtle front trim strip (`red` on Booth D Creative Arts, `orange` on others).
- **Entrance Threshold:** `3.5 × 0.92 × 0.20` dark industrial landing + `0.05` Warm Ivory tread + thin Signature Orange threshold reveal bar.
- **Edge Details:** Two front fascia accent bars + one `+X` right-side hero inlay (`0.032` high × `0.022` deep) — no full neon borders.

## 3. Attachment Point Contract (`PLATFORM_ATTACHMENTS`)

Exported from `utils/platformGeometry.ts` for AN-06 (stalls), AN-07 (scientific exhibits), and AN-08 (robotic assembly):
- `floorTopY`: `0.48`
- `boothFloorTopY`: `0.52`
- `walkwayCenterZ`: `0`
- `entranceCenter`: `[0, 0.48, 4.8]`
- `robotOperatingArea`: `{ center: [1.8, 0.48, -0.35], width: 5.4, depth: 2.2 }`
- `booths[id]`: `{ boothId, code, zoneSlug, origin, floorY, rotationY, corners, rearWallAnchor, exhibitCenter }`

## 4. GSAP Assembly Timeline (`0.00–0.50s` local / `0.50–1.00s` global)

| Layer | Window | Motion | Easing |
|---|---|---|---|
| Foundation Base | `0.00–0.18s` | Vertical rise (`y: -0.28 → 0`) | `power2.out` |
| Architectural Deck | `0.08–0.28s` | Precision settle (`y: +0.34 → 0`) | `power3.out` |
| Flooring Panels (×4) & Walkway | `0.16–0.40s` (`stagger: 0.03s`) | Vertical drop (`y: +0.22 → 0`) | `power2.inOut` / `power3.out` |
| Booth Pads (A–F) | `0.25–0.43s` (`stagger: 0.02s`) | Vertical drop (`y: +0.16 → 0`) | `power3.out` |
| Entrance Threshold | `0.30–0.46s` | Horizontal slide (`z: +0.42 → 0`) | `power3.out` |
| Edge Details | `0.38–0.50s` | Symmetric horizontal expand (`scaleX: 0.001 → 1`) | `sine.inOut` |

Zero elastic/bounce curves; zero scaling solid architectural slabs from zero.

## 5. Quality Profiles (`PLATFORM_QUALITY_DETAILS`)

- **HIGH:** Beveled deck, shadow seam, 4 modular floor panels, edge inlays, booth trims, foundation + booth shadows.
- **BALANCED:** Box deck, shadow seam, 4 modular panels, edge inlays, foundation shadows only.
- **LOW:** Box deck, unified floor slab, edge inlays, all dynamic shadows disabled.

## 6. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/config/platformConfig.ts`
- `src/components/motion/exhibition-entrance/utils/platformGeometry.ts`
- `src/components/motion/exhibition-entrance/animation/platformTimeline.ts`
- `src/components/motion/exhibition-entrance/scene/platform/FoundationBase.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/ArchitecturalDeck.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/ExhibitionFloor.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/CentralWalkway.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/BoothFoundations.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/EntranceThreshold.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/PlatformEdgeDetails.tsx`
- `src/components/motion/exhibition-entrance/scene/platform/ExhibitionPlatform.tsx`
- `docs/exhibition-entrance/AN-05-PLATFORM-ASSEMBLY.md`

**Modified:**
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx` (optional platform props)
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx` (forwarded platform props)
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx` (`Play BP → Platform`, `Blueprint Only`, `Complete Platform`, `Reset`, `Slow (0.22×)`)
- `src/components/motion/exhibition-entrance/index.ts` (exports)

## 7. Verification & Readiness

- TypeScript & targeted ESLint results reported in the final response.
- **No production build (`npm run build`) executed** per AN-05 policy.
- Live WebGL visual inspection available at **`http://localhost:5173/style-guide`** (DEV only); built-in webview browser remained disconnected after the earlier restart, so no visual screenshot claim is made.
- Provisional values: layer heights/bevels, `foundationInset: 0.22`, `floorSeamGap: 0.09`, and threshold depth `0.92` pending visual review with AN-06 stalls.
- **AN-06 Readiness:** **READY FOR AN-06** (Exhibition Stall Construction mounted directly on `PLATFORM_ATTACHMENTS.booths`).
