import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';

/**
 * Redesigned IA-06 Biotechnology & Healthcare — Cohesive Bio-Genomics Lab Diorama.
 * All three stations coexist simultaneously on a circular brushed-titanium plinth:
 *   Left  : Precision Compound Optical Microscope + Sample Slide + Beam Cone
 *   Center: Illuminated B-form DNA Double Helix (22 A-T / G-C pairs) + Dual Laser Scanner
 *   Right : Glass Bio-Reactor Chamber housing a Living Eukaryotic Cell & Organelles
 *   Front : 4-Vial Reagent Carousel + Live Bio-Telemetry Pulse Conduits
 */
export const BIOTECH_DURATION_MS = 7000;
export const BIOTECH_DURATION_SEC = 7.0;
export const BIOTECH_STATIC_SEC = 6.2;

export const BIOTECH_LAYOUT = {
  floorY: -0.14,
  focalCenterY: 0.96,
  plinthRadius: 2.02,
  dna: {
    radius: 0.34,
    height: 1.88,
    turns: 2.2,
    basePairCount: 22,
    posZ: -0.22,
    sequence: [
      'AT', 'GC', 'CG', 'TA', 'GC',
      'AT', 'AT', 'CG', 'GC', 'TA',
      'CG', 'AT', 'GC', 'TA', 'GC',
      'AT', 'CG', 'TA', 'GC', 'AT',
      'GC', 'TA',
    ] as readonly ('AT' | 'GC' | 'CG' | 'TA')[],
  },
  cell: {
    membraneRadius: 0.44,
    nucleusRadius: 0.16,
    chamberPos: [1.18, 0.72, -0.06] as readonly [number, number, number],
  },
  microscope: {
    pos: [-1.18, 0.0, 0.02] as readonly [number, number, number],
    baseWidth: 0.76,
    baseDepth: 0.92,
    stageY: 0.48,
    slideRestZ: 0.18,
    slideExamZ: 0.0,
  },
} as const;

export const BIOTECH_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [0.42, 2.28, 5.85],
    target: [0.0, 0.84, -0.05],
    fov: 34,
  },
  mobile: {
    position: [0.48, 2.65, 7.15],
    target: [0.0, 0.84, -0.05],
    fov: 38,
  },
  minAspectForDesktop: 1.22,
};

export const BIOTECH_DEFINITION: IllustrationDefinition = {
  id: 'biotechnology-healthcare',
  zoneCode: 'ZONE 06',
  title: 'Biotechnology & Healthcare',
  subtitle: 'Bio-Genomics Lab',
  description:
    'A unified laboratory diorama pairing optical microscopy, a living cellular bio-reactor, and an illuminated B-DNA double helix.',
  frameMetaLeft: 'ZONE 06 / BIOTECHNOLOGY & HEALTHCARE',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Unified genomics lab — microscope, DNA double helix, bio-reactor cell, and reagent telemetry.',
  durationMs: BIOTECH_DURATION_MS,
  durationSec: BIOTECH_DURATION_SEC,
  staticCompletionSec: BIOTECH_STATIC_SEC,
  accessibilityDescription:
    'A redesigned biotechnology laboratory diorama showing a compound optical microscope, a central rotating B-form DNA double helix scanned by dual laser rings, a glass bio-reactor chamber housing a rotating eukaryotic cell with organelles, and a reagent carousel linked by live telemetry pulses.',
  stages: [
    {
      id: 'plinth',
      startSec: 0.0,
      endSec: 1.1,
      label: 'Scene 01 — Lab Platform & Optics',
      shortLabel: 'Lab Platform',
      summary: 'Circular optical bench seats the microscope, glass bio-reactor mount, and reagent rack.',
    },
    {
      id: 'instruments',
      startSec: 1.1,
      endSec: 2.5,
      label: 'Scene 02 — Microscope & Bio-Reactor Assembly',
      shortLabel: 'Instruments',
      summary: 'Microscope turret aligns, glass vessel seals, and glowing reagent vials lock into place.',
    },
    {
      id: 'dna-build',
      startSec: 2.5,
      endSec: 4.5,
      label: 'Scene 03 — Double Helix Assembly',
      shortLabel: 'DNA Assembly',
      summary: 'Twenty-two complementary A–T and G–C base pairs assemble upward into a rotating B-DNA helix.',
    },
    {
      id: 'telemetry',
      startSec: 4.5,
      endSec: 6.35,
      label: 'Scene 04 — Live Scanning & Telemetry',
      shortLabel: 'Active Scan',
      summary: 'Laser rings sweep the helix while bio-data pulses flow between microscope, DNA, and bio-reactor.',
    },
    {
      id: 'live-loop',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 05 — Continuous Lab Cycle',
      shortLabel: 'Live Analysis',
      summary: 'Continuous molecular scanning, cellular motion, and telemetry pulses loop seamlessly.',
    },
  ],
};
