import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions for IA-03: Mechanical Engineering.
 * Inline-4 slider-crank engine with exposed front cutaway liners, overhead
 * camshaft (2:1 timing), and intermeshing 18T:24T front steel gear train.
 * Studio floor sits at floorY = -0.180 so exploded crankshaft stays cleanly airborne.
 */
export const MECHANICAL_DURATION_MS = 7000;
export const MECHANICAL_DURATION_SEC = 7.0;
export const MECHANICAL_STATIC_SEC = 5.9;

export const MECHANICAL_LAYOUT = {
  floorY: -0.18,
  crankCenterY: 0.56,
  cylinderXs: [-0.66, -0.22, 0.22, 0.66] as readonly number[],
  // Classic balanced inline-4 flat-plane firing offsets (0, pi, pi, 0)
  phaseOffsets: [0, Math.PI, Math.PI, 0] as readonly number[],
  crankRadius: 0.14, // stroke = 0.28
  rodLength: 0.46, // L/r = 3.29
  piston: {
    radius: 0.155,
    crownAbovePin: 0.105,
    skirtBelowPin: 0.085,
  },
  block: {
    width: 1.78,
    depth: 0.62,
    deckY: 1.28, // crankCenterY (0.56) + TDC pin (0.60) + crown (0.105) + 0.015 clearance = 1.280
    baseY: 0.42, // lower bearing cradle bottom
  },
  head: {
    baseY: 1.28, // seats flush onto engine block deck
    height: 0.18,
    camY: 1.54, // overhead camshaft axis above head top (1.46)
    coverTopY: 1.66,
  },
  gears: {
    planeX: 1.02, // front snout gear mounting plane
    module: 0.02,
    teethA: 18, // pitch radius rA = 0.180
    teethB: 24, // pitch radius rB = 0.240 (3:4 ratio -> 4 crank revs = 3 gear B revs!)
    radiusA: 0.18,
    radiusB: 0.24,
    centerDistance: 0.42, // exact rA + rB
    // Driven gear B sits forward-up (+Z, +Y) at 48 deg from +Y axis so it frames cleanly beside the block
    meshAngleRad: 0.82,
    thickness: 0.08,
  },
  // Controlled CAD exploded offsets (strictly 0.000 when assembled)
  exploded: {
    crankY: -0.24,
    rodY: 0.12,
    pistonY: 0.34,
    headY: 0.56,
    gearX: 0.32,
  },
} as const;

export const MECHANICAL_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [3.15, 2.3, 5.1],
    target: [0.12, 0.98, 0.04],
    fov: 35,
  },
  mobile: {
    position: [3.55, 2.55, 5.75],
    target: [0.12, 0.98, 0.04],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const MECHANICAL_DEFINITION: IllustrationDefinition = {
  id: 'mechanical-engineering',
  zoneCode: 'ZONE 03',
  title: 'Mechanical Engineering',
  subtitle: 'Engineering in Motion',
  description:
    'Examine exploded engine assembly, slider-crank kinematics, overhead cam timing and intermeshing gear transmission.',
  frameMetaLeft: 'ZONE 03 / MECHANICAL ENGINEERING',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Mechanical assembly, motion transmission and precision engineering.',
  durationMs: MECHANICAL_DURATION_MS,
  durationSec: MECHANICAL_DURATION_SEC,
  staticCompletionSec: MECHANICAL_STATIC_SEC,
  accessibilityDescription:
    'Seven-second animated technical illustration of an exploded inline four-cylinder cutaway engine assembling along its mechanical axes, accelerating smoothly via slider-crank kinematics, driving an overhead camshaft and intermeshing 18-to-24-tooth steel timing gears, and separating seamlessly back to its exploded opening composition.',
  stages: [
    {
      id: 'reveal',
      startSec: 0.0,
      endSec: 0.85,
      label: 'Scene 01 — Exploded Engine Reveal',
      shortLabel: 'Exploded Reveal',
      summary:
        'Crankshaft, connecting rods, pistons, cylinder head and timing gears float aligned along their assembly axes.',
    },
    {
      id: 'assembly',
      startSec: 0.85,
      endSec: 2.1,
      label: 'Scene 02 — Precision Mechanical Assembly',
      shortLabel: 'Engine Assembly',
      summary:
        'Components translate sequentially into the cutaway block: crankshaft, connecting rods, pistons, head and gears.',
    },
    {
      id: 'activate',
      startSec: 2.1,
      endSec: 3.0,
      label: 'Scene 03 — Mechanical System Activation',
      shortLabel: 'System Activation',
      summary:
        'Status indicator activates as the crankshaft smoothly begins rotating and driving the reciprocating pistons.',
    },
    {
      id: 'kinematics',
      startSec: 3.0,
      endSec: 4.5,
      label: 'Scene 04 — Piston and Crankshaft Operation',
      shortLabel: 'Slider-Crank Motion',
      summary:
        'All four pistons follow exact slider-crank displacement while connecting rods track each crank pin continuously.',
    },
    {
      id: 'gears',
      startSec: 4.5,
      endSec: 5.55,
      label: 'Scene 05 — Gear Transmission',
      shortLabel: 'Gear Transmission',
      summary:
        'Close view of the 18T driving gear and 24T driven gear transferring motion smoothly in opposite directions.',
    },
    {
      id: 'complete',
      startSec: 5.55,
      endSec: 6.35,
      label: 'Scene 06 — Completed Mechanical System',
      shortLabel: 'System Active',
      summary:
        'Wider view uniting cylinder reciprocation, crankshaft balance, camshaft rotation and engaged gear drive.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Rotation settles cleanly to exact zero phase as components separate back to the opening exploded state.',
    },
  ],
};
