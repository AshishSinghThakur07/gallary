import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions & spatial layout for IA-01: Computing & AI.
 * PCB top surface lies strictly at y = 0.000; all component heights stack
 * upward deterministically with zero unintended intersections.
 */
export const COMPUTING_DURATION_MS = 7000;
export const COMPUTING_DURATION_SEC = 7.0;
export const COMPUTING_STATIC_SEC = 6.0;

export const COMPUTING_LAYOUT = {
  floorY: -0.105,
  pcb: {
    width: 3.8,
    depth: 2.86,
    thickness: 0.08, // y: [-0.080, 0.000]
    cornerRadius: 0.05,
  },
  socket: {
    center: [-0.22, 0.0, 0.06] as Vec3,
    outerSize: 1.28,
    outerHeight: 0.065, // housing y: [0.000, 0.065]
    cavitySize: 1.08, // 0.030 clearance around 1.02 substrate on each side
    bedY: 0.035, // LGA pin contact plane where substrate underside rests
  },
  processor: {
    substrateSize: 1.02,
    substrateHeight: 0.045, // seated y: [0.035, 0.080]
    dieWidth: 0.58,
    dieDepth: 0.5,
    dieHeight: 0.028, // seated y: [0.080, 0.108]
    ihsSkirtSize: 0.9,
    ihsTopSize: 0.74,
    ihsHeight: 0.064, // seated y: [0.080, 0.144] -> encloses die (top 0.108) cleanly
    // Exploded vertical heights (underside Y) for t = 0.00s and t = 7.00s
    explodedSubstrateY: 0.42,
    explodedDieY: 0.9,
    explodedIhsY: 1.4,
    // Seated vertical heights (underside Y)
    seatedSubstrateY: 0.035,
    seatedDieY: 0.08,
    seatedIhsY: 0.08,
  },
  memorySlots: {
    xPositions: [0.76, 0.97, 1.18, 1.39] as readonly number[],
    centerZ: -0.06,
    length: 1.16,
    width: 0.1,
    height: 0.15,
    populatedIndices: [1, 3] as readonly number[],
  },
  vrmLeft: {
    x: -1.28,
    zStart: -0.46,
    zStep: 0.18,
    count: 6,
  },
  vrmRear: {
    z: -0.96,
    xStart: -0.78,
    xStep: 0.22,
    count: 6,
  },
  chipset: {
    center: [0.98, 0.0, 0.98] as Vec3,
    width: 0.92,
    depth: 0.44,
    height: 0.095,
  },
  pcie: {
    center: [-0.7, 0.0, 1.05] as Vec3,
    length: 1.76,
    width: 0.16,
    height: 0.11,
  },
  atxPower: {
    center: [1.7, 0.0, -0.06] as Vec3,
    width: 0.18,
    depth: 1.04,
    height: 0.19,
  },
  ioBlock: {
    center: [-1.45, 0.0, -1.01] as Vec3,
    width: 0.58,
    depth: 0.54,
    height: 0.34,
  },
  neuralNetwork: {
    // 4 structured conceptual layers aligned above the processor & board
    layerXs: [-1.02, -0.34, 0.34, 1.02] as readonly number[],
    layerCounts: [4, 6, 5, 3] as readonly number[],
    layerLabels: ['INPUT', 'HIDDEN 1', 'HIDDEN 2', 'OUTPUT'] as readonly string[],
    centerY: 1.06,
    centerZ: -0.04,
    nodeSpacingZ: 0.24,
    planeHalfHeight: 0.42,
    planeHalfDepth: 0.56,
  },
} as const;

export const COMPUTING_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [3.35, 3.22, 5.85],
    target: [-0.04, 0.36, 0.06],
    fov: 35,
  },
  mobile: {
    position: [4.05, 3.85, 7.1],
    target: [-0.04, 0.38, 0.06],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const COMPUTING_DEFINITION: IllustrationDefinition = {
  id: 'computing-ai',
  zoneCode: 'ZONE 01',
  title: 'Computing & AI',
  subtitle: 'From Silicon to Intelligence',
  description:
    'Explore computing hardware, digital processing and the foundations of artificial intelligence.',
  frameMetaLeft: 'ZONE 01 / COMPUTING & AI',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'A conceptual visualization of computing hardware and AI processing.',
  durationMs: COMPUTING_DURATION_MS,
  durationSec: COMPUTING_DURATION_SEC,
  staticCompletionSec: COMPUTING_STATIC_SEC,
  accessibilityDescription:
    'Seven-second animated technical illustration showing a processor package assembling from its substrate, semiconductor die and brushed aluminum heat spreader, seating into a motherboard socket, activating copper circuit paths, and transitioning into a conceptual four-layer artificial neural network before smoothly returning to its exploded state.',
  stages: [
    {
      id: 'reveal',
      startSec: 0.0,
      endSec: 0.85,
      label: 'Scene 01 — Exploded Processor Reveal',
      shortLabel: 'Exploded Reveal',
      summary:
        'Substrate, semiconductor die and brushed heat spreader begin vertically separated above the motherboard socket.',
    },
    {
      id: 'assembly',
      startSec: 0.85,
      endSec: 2.1,
      label: 'Scene 02 — Precision Processor Assembly',
      shortLabel: 'Processor Assembly',
      summary:
        'The silicon die aligns to the substrate, followed by the heat spreader settling cleanly into the package stack.',
    },
    {
      id: 'socket',
      startSec: 2.1,
      endSec: 3.1,
      label: 'Scene 03 — Motherboard Integration',
      shortLabel: 'Socket Integration',
      summary:
        'The assembled processor seats into the socket, retention clamps lock closed, and the socket indicator activates.',
    },
    {
      id: 'circuits',
      startSec: 3.1,
      endSec: 4.3,
      label: 'Scene 04 — Digital Processing Activation',
      shortLabel: 'Signal Processing',
      summary:
        'Controlled electrical pulses travel along copper traces linking power delivery, processor, memory and expansion buses.',
    },
    {
      id: 'neural',
      startSec: 4.3,
      endSec: 5.7,
      label: 'Scene 05 — Hardware to Artificial Intelligence',
      shortLabel: 'Neural Network',
      summary:
        'Structured input, hidden and output layers activate sequentially above the computing foundation.',
    },
    {
      id: 'complete',
      startSec: 5.7,
      endSec: 6.35,
      label: 'Scene 06 — Completed Computing Illustration',
      shortLabel: 'Complete System',
      summary:
        'Assembled hardware, active signal paths and conceptual neural processing appear together in balance.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Layers deactivate smoothly and the processor separates vertically back to the exact opening composition.',
    },
  ],
};
