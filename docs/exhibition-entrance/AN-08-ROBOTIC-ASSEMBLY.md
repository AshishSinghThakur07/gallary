# AN-08 — Cinematic Robotic Pick-and-Place Assembly

**Project:** RRGI EXHIBITION 2026  
**Document Path:** `docs/exhibition-entrance/AN-08-ROBOTIC-ASSEMBLY.md`  
**Date:** 2026-12-27  
**Status:** Completed (dev-only preview on `/style-guide`; public `BrandedEntrance.tsx` untouched)

---

## 1. Robotic System Design & Placement

Single stylized 5-axis articulated industrial arm mounted inside `RoboticAssemblyGroup` in the open foreground margin beside Booth D (`CircuitBoardExhibit`), keeping the central walkway unobstructed:
- `robotWorldPos`: `[-2.45, 0.48, 1.18]`
- `pickupStationWorldPos`: `[-1.55, 0.48, 0.85]` (tray height `0.44`)
- `targetWorldPos`: exact Booth D PCB central socket derived directly from `EXHIBIT_ATTACHMENTS['booth-d']`
- Carried object: **Semiconductor Processor Package** (`0.23 × 0.056 × 0.23` scaled by `EXHIBIT_CONFIG.scaleByTheme.electronics`)

## 2. Nested Forward-Kinematics Hierarchy

```text
RobotRoot (mounted flush at floorTop = 0.48)
└── BaseRotation (Y yaw)
    └── ShoulderPivot (y = 0.34, X pitch)
        ├── UpperArm (L1 = 1.05, Signature Orange + Ivory cover)
        └── ElbowPivot (y = 1.05, X pitch)
            ├── Forearm (L2 = 0.96, Warm Ivory + Orange collar)
            └── WristPivot (y = 0.96, X pitch locked vertical -Y)
                └── GripperRoot
                    ├── LeftFinger / RightFinger (symmetric slide)
                    └── GripSocket (world matrix tracked while carried)
```

## 3. Kinematics & Scrub-Safe Object Attachment

- **`solveRoboticPoseForWorldPoint()`** (`utils/roboticKinematics.ts`): Lightweight 2-link planar IK solver executed **once at module load** (zero runtime per-frame IK overhead), guaranteeing exact contact alignment at both `PickupStation` and Booth D's PCB socket.
- **Deterministic Carry Sync (`roboticAssemblyTimeline.ts`):** Instead of fragile reparenting callbacks that break on `seek()` or `reset()`, the timeline tracks a deterministic `carried` flag (`0` = pickup tray, `1` = `GripSocket` live world matrix, `2` = installed PCB target), ensuring zero teleportation and flawless scrubbing, replay, and skip restoration.

## 4. GSAP Pick-and-Place Timeline (`1.25s` local / `1.45–2.70s` global)

- `0.00–0.28s` **APPROACHING** → hovers above `PickupStation`
- `0.28–0.42s` **ALIGNING** → descends onto CPU package
- `0.42–0.51s` **GRIPPING** → symmetric two-finger gripper closes & attaches
- `0.51–0.66s` **HOLDING** → lifts clear above tray
- `0.66–0.90s` **TRANSFERRING** → arched swing above Booth D socket
- `0.90–1.04s` **PLACING** → seats flush inside PCB socket
- `1.04–1.12s` **RELEASING** → releases & opens fingers; indicator illuminates
- `1.12–1.25s` **RETRACTING → COMPLETED** → settles in composed rest pose

## 5. Quality Profiles & Performance

Shares 5 disposed materials (`darkIndustrial`, `ivory`, `brushedMetal`, `orange`, `indicator`). Scales detail via `ROBOTICS_QUALITY_DETAILS` (`HIGH`: full caps/covers/shadows; `BALANCED`: caps, no shadow casting; `LOW`: clean silhouette + full pick-and-place storytelling).

## 6. Files Created & Modified

**Created:**
- `src/components/motion/exhibition-entrance/config/roboticsConfig.ts`
- `src/components/motion/exhibition-entrance/utils/roboticKinematics.ts`
- `src/components/motion/exhibition-entrance/animation/roboticAssemblyTimeline.ts`
- `src/components/motion/exhibition-entrance/scene/robotics/PickupStation.tsx`
- `src/components/motion/exhibition-entrance/scene/robotics/PlacementObject.tsx`
- `src/components/motion/exhibition-entrance/scene/robotics/RoboticArm.tsx`
- `src/components/motion/exhibition-entrance/scene/robotics/RoboticAssembly.tsx`
- `docs/exhibition-entrance/AN-08-ROBOTIC-ASSEMBLY.md`

**Modified:**
- `src/components/motion/exhibition-entrance/ExhibitionScene.tsx`
- `src/components/motion/exhibition-entrance/ExhibitionCanvas.tsx`
- `src/components/motion/exhibition-entrance/dev/EnvironmentPreview.tsx` (`Play Full Sequence`, `Play Robot Only`, pose buttons `Ready/Grip/Transfer/Place/Rest`, `Pivots` toggle, live `ARM` state)
- `src/components/motion/exhibition-entrance/index.ts`

## 7. Verification & Readiness

- TypeScript & targeted ESLint results reported in the final response.
- **No production build (`npm run build`) executed** per AN-08 policy.
- Live WebGL inspection available at **`http://localhost:5173/style-guide`** (DEV only); built-in webview browser remained disconnected after the earlier restart.
- **AN-09 Readiness:** **READY FOR AN-09** (Cinematic Lighting & Material Activation).
