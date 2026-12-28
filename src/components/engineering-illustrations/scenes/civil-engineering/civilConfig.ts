import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions for IA-05: Civil Engineering.
 * Architectural cutaway cable-stayed bridge spanning a recessed river channel.
 * Water plane datum sits strictly at y = 0.000; soil cutaway base at floorY = -0.320.
 */
export const CIVIL_DURATION_MS = 7000;
export const CIVIL_DURATION_SEC = 7.0;
export const CIVIL_STATIC_SEC = 5.85;

export interface CableAnchorPair {
  readonly id: string;
  readonly pylonAnchor: Vec3;
  readonly deckAnchor: Vec3;
  readonly tier: number; // 0 (innermost/lowest) .. 3 (outermost/highest)
}

export interface DeckSegmentSpec {
  readonly id: string;
  readonly centerX: number;
  readonly length: number;
  readonly stage: 'starter' | 'approach' | 'cantilever' | 'closure';
}

const PYLON_XS = [-1.06, 1.06] as const;
const LEG_ZS = [-0.32, 0.32] as const;
const ANCHOR_YS = [1.11, 1.24, 1.37, 1.5] as const; // tier 0..3
const MAIN_OFFSETS = [0.3, 0.52, 0.74, 0.96] as const;
const SIDE_OFFSETS = [0.28, 0.48, 0.68, 0.88] as const;

export const CIVIL_CABLES: readonly CableAnchorPair[] = PYLON_XS.flatMap((px, pIdx) =>
  LEG_ZS.flatMap((lz, zIdx) => {
    const deckZ = lz > 0 ? 0.305 : -0.305;
    const towardCenter = px < 0 ? 1 : -1;
    const out: CableAnchorPair[] = [];
    for (let tier = 0; tier < 4; tier++) {
      const py = ANCHOR_YS[tier];
      // Main-span cable (inner face)
      out.push({
        id: `p${pIdx}-z${zIdx}-m${tier}`,
        tier,
        pylonAnchor: [px + towardCenter * 0.045, py, lz],
        deckAnchor: [px + towardCenter * MAIN_OFFSETS[tier], 0.455, deckZ],
      });
      // Side-span cable (outer face)
      out.push({
        id: `p${pIdx}-z${zIdx}-s${tier}`,
        tier,
        pylonAnchor: [px - towardCenter * 0.045, py, lz],
        deckAnchor: [px - towardCenter * SIDE_OFFSETS[tier], 0.455, deckZ],
      });
    }
    return out;
  }),
);

// Exact contiguous 7-segment bridge deck (-2.18 .. +2.18, zero gap, zero overlap)
export const CIVIL_DECK_SEGMENTS: readonly DeckSegmentSpec[] = [
  { id: 'starter-l', centerX: -1.06, length: 0.64, stage: 'starter' },
  { id: 'starter-r', centerX: 1.06, length: 0.64, stage: 'starter' },
  { id: 'approach-l', centerX: -1.78, length: 0.8, stage: 'approach' },
  { id: 'approach-r', centerX: 1.78, length: 0.8, stage: 'approach' },
  { id: 'cant-l', centerX: -0.5, length: 0.48, stage: 'cantilever' },
  { id: 'cant-r', centerX: 0.5, length: 0.48, stage: 'cantilever' },
  { id: 'closure', centerX: 0.0, length: 0.52, stage: 'closure' },
];

export const CIVIL_LAYOUT = {
  floorY: -0.32,
  waterY: 0.0,
  bankTopY: 0.18,
  terrainWidth: 4.5,
  terrainDepth: 1.48,
  pylonXs: PYLON_XS,
  legZs: LEG_ZS,
  pileCapTopY: 0.06,
  deckBottomY: 0.36,
  deckTopY: 0.44,
  deckWidth: 0.64,
  pylonTopY: 1.62,
  exploded: {
    pileLiftY: 0.34,
    capLiftY: 0.46,
  },
} as const;

export const CIVIL_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [1.82, 2.12, 5.65],
    target: [0.0, 0.56, 0.0],
    fov: 34,
  },
  mobile: {
    position: [2.15, 2.6, 7.35],
    target: [0.0, 0.54, 0.0],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const CIVIL_DEFINITION: IllustrationDefinition = {
  id: 'civil-engineering',
  zoneCode: 'ZONE 05',
  title: 'Civil Engineering',
  subtitle: 'From Foundation to Infrastructure',
  description:
    'Explore structural design, construction engineering and modern infrastructure.',
  frameMetaLeft: 'ZONE 05 / CIVIL ENGINEERING',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Conceptual bridge construction and structural load distribution.',
  durationMs: CIVIL_DURATION_MS,
  durationSec: CIVIL_DURATION_SEC,
  staticCompletionSec: CIVIL_STATIC_SEC,
  accessibilityDescription:
    'Seven-second animated architectural model demonstrating cable-stayed bridge construction from exposed foundation piles and pile caps over a soil cutaway, through concrete H-pylon assembly, modular bridge deck installation, anchored stay cables, a vehicle crossing and conceptual structural load-path highlighting before seamlessly resetting.',
  stages: [
    {
      id: 'reveal',
      startSec: 0.0,
      endSec: 0.8,
      label: 'Scene 01 — Foundation Reveal',
      shortLabel: 'Foundation Reveal',
      summary:
        'Soil cross-section, river channel and separated concrete foundation piles appear ready for assembly.',
    },
    {
      id: 'foundation',
      startSec: 0.8,
      endSec: 1.75,
      label: 'Scene 02 — Foundation Construction',
      shortLabel: 'Foundation System',
      summary:
        'Foundation piles drive cleanly to bedrock as reinforced concrete pile caps and abutments settle.',
    },
    {
      id: 'pylons',
      startSec: 1.75,
      endSec: 2.75,
      label: 'Scene 03 — Structural Pylon Assembly',
      shortLabel: 'Pylon Assembly',
      summary:
        'Twin reinforced concrete H-pylons and crossbeams assemble modularly upward above the foundations.',
    },
    {
      id: 'deck',
      startSec: 2.75,
      endSec: 4.0,
      label: 'Scene 04 — Bridge Deck Construction',
      shortLabel: 'Deck Construction',
      summary:
        'Seven modular steel-girder deck segments align continuously across the crossing.',
    },
    {
      id: 'cables',
      startSec: 4.0,
      endSec: 5.1,
      label: 'Scene 05 — Cable-Stayed Structural Connections',
      shortLabel: 'Stay Cables',
      summary:
        'Thirty-two tension cables connect strictly from pylon anchor saddles to matching deck anchors.',
    },
    {
      id: 'load',
      startSec: 5.1,
      endSec: 6.35,
      label: 'Scene 06 — Infrastructure Activation & Load Distribution',
      shortLabel: 'Load Path Active',
      summary:
        'A miniature vehicle crosses while orange highlights trace conceptual force flow to the ground.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Clean cutaway fade restores the exposed foundation model seamlessly without collapsing the bridge.',
    },
  ],
};
