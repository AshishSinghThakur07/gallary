import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from './exhibitionSceneConfig';
import type {
  CameraAnchorSet,
  ExhibitionTheme,
  ExhibitionThemeId,
  StallDimensions,
  Vec3,
} from '../types/exhibition.types';

/**
 * Helper computing collision-safe world-space camera presets derived directly
 * from a stall's world position, yaw rotation, and bounding dimensions.
 * Ensures the camera always stands cleanly in front of the stall facing its
 * signage and central demonstration pedestal with zero wall clipping.
 */
function buildStallCameraAnchors(
  position: Vec3,
  rotationY: number,
  dimensions: StallDimensions,
  fov: number,
  transitionDuration: number,
  angleOffsetRad = 0.24,
): CameraAnchorSet {
  const sinY = Math.sin(rotationY);
  const cosY = Math.cos(rotationY);

  const forwardX = sinY;
  const forwardZ = cosY;

  const camAngle = rotationY + angleOffsetRad;
  const approachX = Math.sin(camAngle);
  const approachZ = Math.cos(camAngle);

  const targetY = Math.min(dimensions.height * 0.56, 1.18);
  const target: Vec3 = [
    Number((position[0] + forwardX * 0.08).toFixed(3)),
    Number(targetY.toFixed(3)),
    Number((position[2] + forwardZ * 0.08).toFixed(3)),
  ];

  // Primary focus framing — balanced distance keeping full header fascia + counter inside viewport
  const primaryDist = 4.65;
  const primary: CameraAnchorSet['primary'] = {
    position: [
      Number((position[0] + approachX * primaryDist).toFixed(3)),
      Number((dimensions.height * 0.96).toFixed(3)),
      Number((position[2] + approachZ * primaryDist).toFixed(3)),
    ],
    target,
    fov,
    transitionDuration,
  };

  // Wider stall overview framing
  const overviewDist = 6.2;
  const overview: CameraAnchorSet['overview'] = {
    position: [
      Number((position[0] + approachX * overviewDist).toFixed(3)),
      Number((dimensions.height * 1.24).toFixed(3)),
      Number((position[2] + approachZ * overviewDist).toFixed(3)),
    ],
    target: [position[0], Number((dimensions.height * 0.52).toFixed(3)), position[2]],
    fov: Math.min(46, fov + 4),
    transitionDuration: 1.0,
  };

  // Close-up framing prepared for Phase 02 engineering demonstrations
  const closeDist = 2.95;
  const closeUp: CameraAnchorSet['closeUp'] = {
    position: [
      Number((position[0] + approachX * closeDist).toFixed(3)),
      Number((dimensions.height * 0.72).toFixed(3)),
      Number((position[2] + approachZ * closeDist).toFixed(3)),
    ],
    target: [
      Number((position[0] + forwardX * 0.14).toFixed(3)),
      0.86,
      Number((position[2] + forwardZ * 0.14).toFixed(3)),
    ],
    fov: Math.max(30, fov - 6),
    transitionDuration: 0.9,
  };

  return {
    overview,
    primary,
    closeUp,
    approachDirection: [
      Number(approachX.toFixed(4)),
      0,
      Number(approachZ.toFixed(4)),
    ],
    retreatDirection: [
      Number((-approachX).toFixed(4)),
      0,
      Number((-approachZ).toFixed(4)),
    ],
  };
}

function makeTheme(config: {
  id: ExhibitionThemeId;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  categories: readonly string[];
  accentColor: string;
  position: Vec3;
  rotationY: number;
  height: number;
  fov: number;
  transitionDuration: number;
  cameraAngleOffset?: number;
  fasciaLines: readonly string[];
  backwallSubtitle: string;
  demoTitle: string;
  demoDuration: number;
  modelAnchors: ExhibitionTheme['modelAnchors'];
}): ExhibitionTheme {
  const code = String(config.order).padStart(2, '0');
  const dimensions: StallDimensions = {
    width: 3.1,
    depth: 1.95,
    height: config.height,
    counterWidth: 1.45,
    counterHeight: 0.68,
    counterDepth: 0.56,
  };

  const cameraAnchors = buildStallCameraAnchors(
    config.position,
    config.rotationY,
    dimensions,
    config.fov,
    config.transitionDuration,
    config.cameraAngleOffset,
  );

  return {
    id: config.id,
    order: config.order,
    code,
    slug: config.id,
    title: config.title,
    shortTitle: config.shortTitle,
    description: config.description,
    categories: config.categories,
    accentColor: config.accentColor,
    accessibilityDescription: `Zone ${code}: ${config.title}. ${config.description}`,
    transform: {
      position: config.position,
      rotation: [0, config.rotationY, 0],
    },
    dimensions,
    camera: {
      position: cameraAnchors.primary.position,
      target: cameraAnchors.primary.target,
      fov: cameraAnchors.primary.fov,
      transitionDuration: cameraAnchors.primary.transitionDuration,
    },
    cameraAnchors,
    modelAnchors: config.modelAnchors,
    signage: {
      zoneLabel: `ZONE ${code}`,
      fasciaTitle: config.title.toUpperCase(),
      fasciaLines: config.fasciaLines,
      backwallSubtitle: config.backwallSubtitle,
      counterLabel: `${code} · ${config.shortTitle.toUpperCase()}`,
    },
    demonstration: {
      id: `demo-${config.id}`,
      title: config.demoTitle,
      duration: config.demoDuration,
      enabled: true,
    },
    assets: {
      fallback: `stall-${config.id}`,
    },
  };
}

const H = EXHIBITION_SCENE_CONFIG.stallHeights;

/**
 * Single authoritative source of truth for the seven RRGI EXHIBITION 2026
 * engineering disciplines across navigation, physical signage, camera presets,
 * anchors, accessibility labels, and fallback views.
 */
export const EXHIBITION_THEMES: readonly ExhibitionTheme[] = [
  makeTheme({
    id: 'computing-ai',
    order: 1,
    title: 'Computing & AI',
    shortTitle: 'Computing & AI',
    description:
      'Explore intelligent software, modern processor architecture, workstations and server infrastructure powering reliable digital systems.',
    categories: [
      'Artificial Intelligence',
      'Software Engineering',
      'Cloud Computing',
      'Cybersecurity',
      'Computing Hardware',
    ],
    accentColor: EXHIBITION_PALETTE.accentComputing,
    position: [-4.15, 0, -3.45],
    rotationY: 0,
    height: H.rear,
    fov: 38,
    transitionDuration: 1.55,
    cameraAngleOffset: 0.24,
    fasciaLines: ['COMPUTING & AI'],
    backwallSubtitle: 'WORKSTATIONS · PROCESSORS · SERVERS',
    demoTitle: 'From Hardware to Intelligence',
    demoDuration: 8,
    modelAnchors: [
      { id: 'computing.processorSocket', localPosition: [0, 0.72, 0.08], description: 'CPU socket & cooling assembly pedestal' },
      { id: 'computing.serverDisplay', localPosition: [0.92, 0.08, -0.35], description: 'Server rack bay' },
      { id: 'computing.workstation', localPosition: [-0.88, 0.08, -0.15], description: 'Computing workstation console' },
    ],
  }),
  makeTheme({
    id: 'robotics-mechatronics',
    order: 2,
    title: 'Robotics & Mechatronics',
    shortTitle: 'Robotics',
    description:
      'Inspect articulated industrial manipulators, automated material handling, precision actuation and closed-loop mechatronic control.',
    categories: [
      'Robotics',
      'Industrial Automation',
      'Embedded Systems',
      'Control Systems',
      'Intelligent Machines',
    ],
    accentColor: EXHIBITION_PALETTE.accentRobotics,
    position: [0, 0, -3.45],
    rotationY: 0,
    height: H.rear,
    fov: 38,
    transitionDuration: 1.6,
    cameraAngleOffset: 0.2,
    fasciaLines: ['ROBOTICS & MECHATRONICS'],
    backwallSubtitle: 'ARTICULATED ARMS · AUTOMATION',
    demoTitle: 'Precision in Motion',
    demoDuration: 10,
    modelAnchors: [
      { id: 'robotics.robotBase', localPosition: [-0.28, 0.08, 0.08], description: 'Primary articulated arm mounting plinth' },
      { id: 'robotics.pickupStation', localPosition: [0.68, 0.08, 0.24], description: 'Component intake tray' },
      { id: 'robotics.placementStation', localPosition: [0.58, 0.08, -0.36], description: 'Precision placement jig' },
    ],
  }),
  makeTheme({
    id: 'mechanical-engineering',
    order: 3,
    title: 'Mechanical Engineering',
    shortTitle: 'Mechanical',
    description:
      'Examine rotating powertrains, precision gear transmissions, manufacturing mechanisms and kinetic mechanical assemblies.',
    categories: [
      'Mechanical Design',
      'Manufacturing',
      'CAD/CAM',
      'Thermodynamics',
      'Machine Design',
    ],
    accentColor: EXHIBITION_PALETTE.accentMechanical,
    position: [4.15, 0, -3.45],
    rotationY: 0,
    height: H.rear,
    fov: 38,
    transitionDuration: 1.6,
    cameraAngleOffset: -0.24,
    fasciaLines: ['MECHANICAL ENGINEERING'],
    backwallSubtitle: 'ENGINES · GEAR TRAINS · MECHANICS',
    demoTitle: 'The Mechanics of Motion',
    demoDuration: 9,
    modelAnchors: [
      { id: 'mechanical.engineMount', localPosition: [-0.35, 0.72, 0.05], description: 'Inline engine block pedestal' },
      { id: 'mechanical.transmissionMount', localPosition: [0.76, 0.72, 0.05], description: 'Gear transmission test rig' },
    ],
  }),
  makeTheme({
    id: 'electronics-communication',
    order: 4,
    title: 'Electronics & Communication',
    shortTitle: 'Electronics',
    description:
      'Investigate printed circuit boards, microcontrollers, wireless antennas and signal-processing hardware built for real-world telemetry.',
    categories: [
      'Embedded Systems',
      'Semiconductor Technology',
      'VLSI',
      'Wireless Communication',
    ],
    accentColor: EXHIBITION_PALETTE.accentElectronics,
    position: [5.85, 0, -0.15],
    rotationY: -1.42,
    height: H.lateral,
    fov: 38,
    transitionDuration: 1.7,
    cameraAngleOffset: -0.16,
    fasciaLines: ['ELECTRONICS &', 'COMMUNICATION'],
    backwallSubtitle: 'PCB · MICROCONTROLLERS · ANTENNAS',
    demoTitle: 'Connecting the Digital World',
    demoDuration: 8,
    modelAnchors: [
      { id: 'electronics.pcbMount', localPosition: [-0.25, 0.72, 0.12], description: 'Main PCB workstation surface' },
      { id: 'electronics.antennaMount', localPosition: [0.82, 0.08, -0.25], description: 'RF mast & transceiver bay' },
    ],
  }),
  makeTheme({
    id: 'civil-engineering',
    order: 5,
    title: 'Civil Engineering',
    shortTitle: 'Civil',
    description:
      'Study structural bridge spans, reinforced architectural frameworks, foundation geometry and resilient urban infrastructure models.',
    categories: [
      'Structural Engineering',
      'Infrastructure',
      'Construction',
      'Sustainable Development',
    ],
    accentColor: EXHIBITION_PALETTE.accentCivil,
    position: [3.95, 0, 3.35],
    rotationY: -0.34,
    height: H.front,
    fov: 38,
    transitionDuration: 1.6,
    cameraAngleOffset: 0.14,
    fasciaLines: ['CIVIL ENGINEERING'],
    backwallSubtitle: 'BRIDGES · STRUCTURES · FOUNDATIONS',
    demoTitle: 'Building the Future',
    demoDuration: 9,
    modelAnchors: [
      { id: 'civil.bridgeFoundation', localPosition: [-0.22, 0.72, 0.08], description: 'Span bridge plinth' },
      { id: 'civil.structureMount', localPosition: [0.86, 0.08, -0.22], description: 'Architectural tower frame base' },
    ],
  }),
  makeTheme({
    id: 'biotechnology-healthcare',
    order: 6,
    title: 'Biotechnology & Healthcare',
    shortTitle: 'Biotechnology',
    description:
      'Step inside a clean laboratory environment highlighting optical microscopy, molecular double-helix structures and biomedical instrumentation.',
    categories: [
      'Biotechnology',
      'Biological Research',
      'Biomedical Engineering',
      'Healthcare Innovation',
    ],
    accentColor: EXHIBITION_PALETTE.accentBiotech,
    position: [-3.95, 0, 3.35],
    rotationY: 0.34,
    height: H.front,
    fov: 38,
    transitionDuration: 1.6,
    cameraAngleOffset: -0.14,
    fasciaLines: ['BIOTECHNOLOGY &', 'HEALTHCARE'],
    backwallSubtitle: 'MICROSCOPY · DNA · LABORATORY',
    demoTitle: 'Engineering for Life',
    demoDuration: 8,
    modelAnchors: [
      { id: 'biotechnology.microscopeMount', localPosition: [-0.45, 0.72, 0.08], description: 'Optical microscope bench mount' },
      { id: 'biotechnology.dnaMount', localPosition: [0.58, 0.72, 0.0], description: 'Molecular double-helix display plinth' },
    ],
  }),
  makeTheme({
    id: 'energy-sustainability',
    order: 7,
    title: 'Energy & Sustainability',
    shortTitle: 'Energy',
    description:
      'Discover wind turbine mechanics, photovoltaic solar tracking, stationary battery storage and clean electric vehicle charging infrastructure.',
    categories: [
      'Renewable Energy',
      'Energy Storage',
      'Electric Mobility',
      'Environmental Engineering',
    ],
    accentColor: EXHIBITION_PALETTE.accentSustainability,
    position: [-5.85, 0, -0.15],
    rotationY: 1.42,
    height: H.lateral,
    fov: 38,
    transitionDuration: 1.7,
    cameraAngleOffset: 0.16,
    fasciaLines: ['ENERGY &', 'SUSTAINABILITY'],
    backwallSubtitle: 'WIND · SOLAR · STORAGE · EV',
    demoTitle: 'Powering a Sustainable Future',
    demoDuration: 9,
    modelAnchors: [
      { id: 'sustainability.turbineBase', localPosition: [-0.62, 0.08, -0.22], description: 'Wind turbine foundation socket' },
      { id: 'sustainability.solarArray', localPosition: [0.32, 0.72, 0.08], description: 'Tilted solar array mounting deck' },
      { id: 'sustainability.evStation', localPosition: [0.95, 0.08, 0.25], description: 'EV charging & storage plinth' },
    ],
  }),
] as const;

export const EXHIBITION_THEME_MAP: Readonly<Record<ExhibitionThemeId, ExhibitionTheme>> =
  Object.fromEntries(EXHIBITION_THEMES.map((t) => [t.id, t])) as Record<
    ExhibitionThemeId,
    ExhibitionTheme
  >;

export const DEFAULT_EXHIBITION_THEME_ID: ExhibitionThemeId = EXHIBITION_THEMES[0].id;

export function getExhibitionThemeById(id: string): ExhibitionTheme {
  return (
    EXHIBITION_THEME_MAP[id as ExhibitionThemeId] ?? EXHIBITION_THEMES[0]
  );
}

export function getExhibitionThemeIndex(id: ExhibitionThemeId): number {
  const idx = EXHIBITION_THEMES.findIndex((t) => t.id === id);
  return idx >= 0 ? idx : 0;
}
