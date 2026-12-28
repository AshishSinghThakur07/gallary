import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';

/**
 * Single authoritative configuration for IA-06: Biotechnology & Healthcare.
 * Uses three normalized observational-scale groups centered at origin (0, 0.85, 0)
 * inside one shared WebGL canvas to guarantee clean depth precision and zero clipping.
 */
export const BIOTECH_DURATION_MS = 7000;
export const BIOTECH_DURATION_SEC = 7.0;
export const BIOTECH_STATIC_SEC = 5.85;

export const BIOTECH_LAYOUT = {
  floorY: -0.1,
  focalCenterY: 0.88,
  dna: {
    radius: 0.36,
    height: 1.96,
    turns: 2.0,
    basePairCount: 20, // 10 base pairs per helical turn (authentic B-DNA geometry!)
    // Fixed conceptual biological sequence (A-T / G-C strictly complementary)
    sequence: [
      'AT', 'GC', 'CG', 'TA', 'GC',
      'AT', 'AT', 'CG', 'GC', 'TA',
      'CG', 'AT', 'GC', 'TA', 'GC',
      'AT', 'CG', 'TA', 'GC', 'AT',
    ] as readonly ('AT' | 'GC' | 'CG' | 'TA')[],
  },
  cell: {
    membraneRadius: 0.86,
    nucleusRadius: 0.34,
  },
  microscope: {
    baseWidth: 0.88,
    baseDepth: 1.12,
    stageY: 0.56,
    slideRestZ: 0.24,
    slideExamZ: 0.0,
  },
} as const;

export const BIOTECH_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [2.25, 1.85, 4.15],
    target: [0.0, 0.88, 0.02],
    fov: 35,
  },
  mobile: {
    position: [2.55, 2.05, 4.85],
    target: [0.0, 0.88, 0.02],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const BIOTECH_DEFINITION: IllustrationDefinition = {
  id: 'biotechnology-healthcare',
  zoneCode: 'ZONE 06',
  title: 'Biotechnology & Healthcare',
  subtitle: 'Engineering Life',
  description:
    'Explore biological research, molecular science and innovations in healthcare technology.',
  frameMetaLeft: 'ZONE 06 / BIOTECHNOLOGY & HEALTHCARE',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Conceptual visualization of microscopic examination and molecular analysis.',
  durationMs: BIOTECH_DURATION_MS,
  durationSec: BIOTECH_DURATION_SEC,
  staticCompletionSec: BIOTECH_STATIC_SEC,
  accessibilityDescription:
    'A conceptual scientific visualization showing laboratory examination with a compound optical microscope, a smooth scale transition into a cutaway eukaryotic cell and chromosomes, and a rotating B-form DNA double helix undergoing conceptual molecular analysis.',
  stages: [
    {
      id: 'microscope',
      startSec: 0.0,
      endSec: 0.8,
      label: 'Scene 01 — Laboratory Instrument Reveal',
      shortLabel: 'Microscope Reveal',
      summary:
        'A compound optical microscope presents a biological sample slide under gentle base illumination.',
    },
    {
      id: 'focus',
      startSec: 0.8,
      endSec: 1.7,
      label: 'Scene 02 — Sample Positioning and Focus',
      shortLabel: 'Optical Focus',
      summary:
        'The slide centers, the objective turret rotates to position, and the condenser illuminates the specimen.',
    },
    {
      id: 'transition',
      startSec: 1.7,
      endSec: 2.7,
      label: 'Scene 03 — Microscopic World Transition',
      shortLabel: 'Scale Transition',
      summary:
        'Matched optical aperture transition carries the viewer conceptually into the cellular scale.',
    },
    {
      id: 'cell',
      startSec: 2.7,
      endSec: 3.75,
      label: 'Scene 04 — Cellular Structure Exploration',
      shortLabel: 'Cellular Scale',
      summary:
        'Translucent eukaryotic cutaway reveals cytoplasm, mitochondria, nucleus and paired chromosomes.',
    },
    {
      id: 'dna',
      startSec: 3.75,
      endSec: 5.05,
      label: 'Scene 05 — Chromosome to DNA Visualization',
      shortLabel: 'DNA Structure',
      summary:
        'Conceptual scale shift unveils a rotating double helix with complementary A–T and G–C base pairs.',
    },
    {
      id: 'analysis',
      startSec: 5.05,
      endSec: 6.35,
      label: 'Scene 06 — Molecular Analysis & Healthcare Research',
      shortLabel: 'Molecular Analysis',
      summary:
        'A restrained orange analysis ring scans along the double helix, highlighting sequential base pairs.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Smooth optical aperture transition restores the initial microscope composition cleanly.',
    },
  ],
};
