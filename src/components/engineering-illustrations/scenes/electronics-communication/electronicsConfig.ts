import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions for IA-04: Electronics & Communication.
 * Primary TX development board top sits strictly at y = 0.000.
 * Secondary RX wireless receiver module sits clearly separated across +X.
 */
export const ELECTRONICS_DURATION_MS = 7000;
export const ELECTRONICS_DURATION_SEC = 7.0;
export const ELECTRONICS_STATIC_SEC = 5.9;

export const ELECTRONICS_LAYOUT = {
  floorY: -0.105,
  txBoard: {
    center: [-0.68, 0.0, 0.06] as Vec3,
    width: 2.48,
    depth: 1.88,
    thickness: 0.065, // y: [-0.065, 0.000]
  },
  rxBoard: {
    center: [1.52, 0.0, -0.18] as Vec3,
    width: 0.96,
    depth: 0.96,
    thickness: 0.065, // y: [-0.065, 0.000]
  },
  // Local offsets on TX board
  mcuLocal: [-0.14, 0.0, 0.04] as Vec3,
  crystalLocal: [-0.14, 0.0, 0.56] as Vec3,
  regulatorLocal: [-0.94, 0.0, 0.42] as Vec3,
  inputConnLocal: [-1.06, 0.0, 0.04] as Vec3,
  rfModuleLocal: [0.68, 0.0, -0.22] as Vec3,
  txAntennaLocal: [0.92, 0.0, -0.22] as Vec3,
  rxAntennaLocal: [-0.28, 0.0, -0.16] as Vec3,
  // World-space antenna propagation endpoints (mid-whip height y = 0.62)
  txAntennaWorldMid: [0.24, 0.62, -0.16] as Vec3,
  rxAntennaWorldMid: [1.24, 0.62, -0.34] as Vec3,
  exploded: {
    mcuY: 0.54,
    passivesY: 0.34,
    rfModuleY: 0.44,
    connectorY: 0.42,
  },
} as const;

export const ELECTRONICS_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [0.48, 2.85, 5.65],
    target: [0.06, 0.3, -0.02],
    fov: 36,
  },
  mobile: {
    position: [0.62, 3.45, 6.85],
    target: [0.06, 0.3, -0.02],
    fov: 40,
  },
  minAspectForDesktop: 1.22,
};

export const ELECTRONICS_DEFINITION: IllustrationDefinition = {
  id: 'electronics-communication',
  zoneCode: 'ZONE 04',
  title: 'Electronics & Communication',
  subtitle: 'Signals into Systems',
  description:
    'Explore printed circuit board assembly, embedded signal routing and wireless transmitter-to-receiver communication.',
  frameMetaLeft: 'ZONE 04 / ELECTRONICS & COMMUNICATION',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Electronic circuits, embedded systems and wireless communication.',
  durationMs: ELECTRONICS_DURATION_MS,
  durationSec: ELECTRONICS_DURATION_SEC,
  staticCompletionSec: ELECTRONICS_STATIC_SEC,
  accessibilityDescription:
    'Seven-second animated technical illustration showing a muted-green embedded communication PCB assembling its microcontroller, crystal oscillator, passive components, input connector and RF module, routing sequential electrical pulses along copper traces, transmitting conceptual wireless wavefronts to a secondary receiver board, illuminating the data-received indicator, and returning smoothly to its exploded state.',
  stages: [
    {
      id: 'reveal',
      startSec: 0.0,
      endSec: 0.8,
      label: 'Scene 01 — Exploded Electronics Reveal',
      shortLabel: 'Exploded Reveal',
      summary:
        'Microcontroller, RF shielding module, passives, crystal and input connector hover aligned above their PCB pads.',
    },
    {
      id: 'assembly',
      startSec: 0.8,
      endSec: 2.0,
      label: 'Scene 02 — Precision PCB Assembly',
      shortLabel: 'PCB Assembly',
      summary:
        'Components seat sequentially onto matching solder pads without overlap or bouncing.',
    },
    {
      id: 'activate',
      startSec: 2.0,
      endSec: 2.85,
      label: 'Scene 03 — Electronic System Activation',
      shortLabel: 'Power Activated',
      summary:
        'The power LED lights up and the central microcontroller enters its active operating state.',
    },
    {
      id: 'signals',
      startSec: 2.85,
      endSec: 4.0,
      label: 'Scene 04 — Embedded Signal Processing',
      shortLabel: 'Signal Routing',
      summary:
        'Controlled electrical pulses travel along defined copper traces from input and clock through the microcontroller to the RF module.',
    },
    {
      id: 'wireless',
      startSec: 4.0,
      endSec: 5.35,
      label: 'Scene 05 — Wireless Signal Transmission',
      shortLabel: 'RF Transmission',
      summary:
        'Restrained wavefront arcs propagate from the transmitting antenna to the secondary receiving module.',
    },
    {
      id: 'complete',
      startSec: 5.35,
      endSec: 6.35,
      label: 'Scene 06 — Successful Communication',
      shortLabel: 'Data Received',
      summary:
        'Both transmitter and receiver boards remain illuminated confirming completed conceptual communication.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Wavefronts fade, indicators dim and components rise smoothly back to their opening exploded alignment.',
    },
  ],
};
