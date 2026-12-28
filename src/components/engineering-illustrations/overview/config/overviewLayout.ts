import type { IllustrationId, Vec3 } from '../../types/illustration.types';

/**
 * Single authoritative spatial, pathway, camera, and metadata specification for
 * IA-14: Seven Disciplines. One Connected Ecosystem.
 * Platform top surface lies strictly at y = 0.000; all modules seat deterministically
 * upward with verified clearance and clear isometric sightlines.
 */
export const OVERVIEW_CYCLE_SEC = 24.0;

export const OVERVIEW_PLATFORM = {
  width: 6.2,
  depth: 3.9,
  thickness: 0.22, // y: [-0.220, 0.000]
  subRimThickness: 0.06, // y: [-0.280, -0.220]
  floorY: -0.28,
} as const;

export interface OverviewDisciplineMeta {
  readonly id: IllustrationId;
  readonly code: string;
  readonly shortName: string;
  readonly title: string;
  readonly roleSummary: string;
  readonly anchorPos: Vec3;
  readonly labelOffsetY: number;
  readonly markerOffsetXZ?: readonly [number, number];
  readonly preferredSide: 'left' | 'right';
}

export const OVERVIEW_DISCIPLINES: readonly OverviewDisciplineMeta[] = [
  {
    id: 'computing-ai',
    code: '01',
    shortName: 'Computing & AI',
    title: 'Computing & AI',
    roleSummary: 'Central processor & active signal routing',
    anchorPos: [0.0, 0.0, 0.2],
    labelOffsetY: 0.42,
    preferredSide: 'left',
  },
  {
    id: 'robotics-mechatronics',
    code: '02',
    shortName: 'Robotics',
    title: 'Robotics & Mechatronics',
    roleSummary: 'Coordinated pick-and-place arm',
    anchorPos: [1.82, 0.0, 0.28],
    labelOffsetY: 0.62,
    markerOffsetXZ: [-0.08, 0.16],
    preferredSide: 'right',
  },
  {
    id: 'mechanical-engineering',
    code: '03',
    shortName: 'Mechanical',
    title: 'Mechanical Engineering',
    roleSummary: 'Cutaway slider-crank engine & gears',
    anchorPos: [-1.88, 0.0, 0.62],
    labelOffsetY: 0.84,
    preferredSide: 'left',
  },
  {
    id: 'electronics-communication',
    code: '04',
    shortName: 'Electronics',
    title: 'Electronics & Communication',
    roleSummary: 'PCB transceiver & signal tower',
    anchorPos: [2.1, 0.0, -1.04],
    labelOffsetY: 1.56,
    preferredSide: 'right',
  },
  {
    id: 'civil-engineering',
    code: '05',
    shortName: 'Civil',
    title: 'Civil Engineering',
    roleSummary: 'Cable-stayed bridge & moving transit',
    anchorPos: [-0.04, 0.0, -1.16],
    labelOffsetY: 0.96,
    preferredSide: 'left',
  },
  {
    id: 'biotechnology-healthcare',
    code: '06',
    shortName: 'Biotechnology',
    title: 'Biotechnology & Healthcare',
    roleSummary: 'Rotating B-form DNA double helix',
    anchorPos: [0.98, 0.0, 1.32],
    labelOffsetY: 1.12,
    preferredSide: 'right',
  },
  {
    id: 'energy-sustainability',
    code: '07',
    shortName: 'Energy',
    title: 'Energy & Sustainability',
    roleSummary: 'Wind turbine, solar array & storage',
    anchorPos: [-2.08, 0.0, -1.02],
    labelOffsetY: 1.78,
    preferredSide: 'left',
  },
] as const;

export const OVERVIEW_DISCIPLINE_MAP: Readonly<Record<IllustrationId, OverviewDisciplineMeta>> =
  Object.fromEntries(OVERVIEW_DISCIPLINES.map((d) => [d.id, d])) as Record<
    IllustrationId,
    OverviewDisciplineMeta
  >;

/** Shared mini-robot dimensions (scaled cleanly for the unified ecosystem). */
export const MINI_ROBOT_LAYOUT = {
  baseLocalPos: [-0.36, 0.0, 0.0] as Vec3,
  shoulderPivotY: 0.25,
  upperLen: 0.56,
  foreLen: 0.5,
  gripperDrop: 0.14,
  workpieceSize: [0.095, 0.075, 0.095] as Vec3,
  gripperClosedSpread: 0.0565, // exact flush contact: 0.0475 + 0.0090 = 0.0565
  gripperOpenSpread: 0.088,
  pickupLocal: [0.28, 0.0, 0.28] as Vec3,
  pickupPadH: 0.036,
  pickupPartCenter: [0.28, 0.0735, 0.28] as Vec3, // 0.036 + 0.0375
  fixtureLocal: [0.28, 0.0, -0.26] as Vec3,
  fixturePadH: 0.048,
  fixturePartCenter: [0.28, 0.0855, -0.26] as Vec3, // 0.048 + 0.0375
  restLocalTip: [-0.04, 0.44, 0.02] as Vec3,
} as const;

/** Shared mini-engine dimensions reusing IA-03 exact involute spur gear geometry. */
export const MINI_ENGINE_LAYOUT = {
  crankCenterY: 0.24,
  cylinderXs: [-0.19, 0.19] as readonly number[],
  phaseOffsets: [0, Math.PI] as readonly number[],
  crankRadius: 0.085,
  rodLength: 0.275,
  pistonRadius: 0.095,
  pistonCrown: 0.06,
  pistonSkirt: 0.05,
  deckY: 0.68,
  gearPlaneX: 0.42,
  gearModule: 0.013,
  teethA: 16, // pitchR = 0.104 (3:2 ratio vs 24T -> exact 24s integer period!)
  teethB: 24, // pitchR = 0.156 -> exact centerDist = 0.260
  radiusA: 0.104,
  radiusB: 0.156,
  meshAngleRad: 0.72,
  gearThickness: 0.05,
} as const;

/** Orthogonal Manhattan-routed technical pathways from central CPU to all 6 disciplines. */
export interface PathwaySpec {
  readonly id: string;
  readonly disciplineId: IllustrationId;
  readonly points: readonly Vec3[];
  readonly phaseOffset: number;
}

const PY = 0.006;

export const OVERVIEW_PATHWAYS: readonly PathwaySpec[] = [
  {
    id: 'path-energy',
    disciplineId: 'energy-sustainability',
    points: [
      [-1.58, PY, -0.68],
      [-1.16, PY, -0.68],
      [-1.16, PY, 0.02],
      [-0.64, PY, 0.02],
    ],
    phaseOffset: 0.0,
  },
  {
    id: 'path-civil',
    disciplineId: 'civil-engineering',
    points: [
      [-0.04, PY, -0.84],
      [-0.04, PY, -0.3],
    ],
    phaseOffset: 0.16,
  },
  {
    id: 'path-electronics',
    disciplineId: 'electronics-communication',
    points: [
      [1.76, PY, -0.82],
      [1.14, PY, -0.82],
      [1.14, PY, -0.02],
      [0.64, PY, -0.02],
    ],
    phaseOffset: 0.34,
  },
  {
    id: 'path-mechanical',
    disciplineId: 'mechanical-engineering',
    points: [
      [-1.34, PY, 0.62],
      [-0.94, PY, 0.62],
      [-0.94, PY, 0.34],
      [-0.64, PY, 0.34],
    ],
    phaseOffset: 0.5,
  },
  {
    id: 'path-robotics',
    disciplineId: 'robotics-mechatronics',
    points: [
      [1.36, PY, 0.28],
      [0.64, PY, 0.28],
    ],
    phaseOffset: 0.66,
  },
  {
    id: 'path-biotech',
    disciplineId: 'biotechnology-healthcare',
    points: [
      [0.98, PY, 1.06],
      [0.98, PY, 0.56],
      [0.52, PY, 0.56],
      [0.52, PY, 0.44],
    ],
    phaseOffset: 0.82,
  },
] as const;

export const OVERVIEW_CAMERA_POSES = {
  desktop: {
    position: [1.42, 4.68, 7.95] as Vec3,
    target: [-0.04, 0.36, -0.02] as Vec3,
    fov: 32,
  },
  tablet: {
    position: [1.45, 4.88, 8.28] as Vec3,
    target: [-0.04, 0.36, -0.02] as Vec3,
    fov: 32,
  },
  mobile: {
    position: [1.22, 6.25, 9.7] as Vec3,
    target: [-0.04, 0.36, 0.02] as Vec3,
    fov: 39,
  },
} as const;
