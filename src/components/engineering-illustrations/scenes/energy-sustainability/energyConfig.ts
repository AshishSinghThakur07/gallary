import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Redesigned IA-07 Energy & Sustainability — Circular Smart Microgrid Eco-Island.
 * Combines Wind Turbines, Tracking Solar Array, Inverter Hub + Balance Ring,
 * 4-Column Battery Storage Vault, Cantilevered Smart Campus, and Moving EV Shuttle.
 */
export const ENERGY_DURATION_MS = 7000;
export const ENERGY_DURATION_SEC = 7.0;
export const ENERGY_STATIC_SEC = 6.2;

export const ENERGY_LAYOUT = {
  floorY: -0.2,
  islandRadius: 2.38,
  baseWidth: 4.6,
  baseDepth: 4.6,
  baseThickness: 0.2,
  turbines: [
    { id: 'wt-a', pos: [-1.58, 0.0, -0.66] as Vec3, towerH: 1.62, rotorR: 0.54, phaseOffset: 0.0 },
    { id: 'wt-b', pos: [-1.06, 0.0, 0.54] as Vec3, towerH: 1.28, rotorR: 0.44, phaseOffset: 1.05 },
  ] as const,
  solarOrigin: [-0.24, 0.0, 1.04] as Vec3,
  converterPos: [-0.08, 0.0, -0.22] as Vec3,
  batteryPos: [0.58, 0.0, -0.44] as Vec3,
  buildings: [
    { id: 'b-tall', pos: [1.38, 0.0, -0.34] as Vec3, w: 0.54, h: 1.02, d: 0.54 },
    { id: 'b-mid', pos: [1.18, 0.0, 0.44] as Vec3, w: 0.58, h: 0.62, d: 0.48 },
    { id: 'b-west', pos: [0.76, 0.0, -1.04] as Vec3, w: 0.44, h: 0.46, d: 0.42 },
  ] as const,
  evChargerPos: [0.64, 0.0, 1.04] as Vec3,
  streetLights: [
    [0.86, 0.0, 0.08] as Vec3,
    [1.14, 0.0, -0.02] as Vec3,
    [0.34, 0.0, 0.72] as Vec3,
  ] as const,
} as const;

export const ENERGY_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [1.45, 3.15, 6.85],
    target: [0.04, 0.44, 0.0],
    fov: 34,
  },
  mobile: {
    position: [1.75, 3.85, 8.35],
    target: [0.04, 0.44, 0.0],
    fov: 38,
  },
  minAspectForDesktop: 1.22,
};

export const ENERGY_DEFINITION: IllustrationDefinition = {
  id: 'energy-sustainability',
  zoneCode: 'ZONE 07',
  title: 'Energy & Sustainability',
  subtitle: 'Smart Microgrid',
  description:
    'A circular renewable eco-island combining wind turbines, tracking solar panels, central storage, a smart campus, and an electric shuttle loop.',
  frameMetaLeft: 'ZONE 07 / ENERGY & SUSTAINABILITY',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Smart microgrid eco-island — continuous wind, solar, battery storage, and EV mobility loop.',
  durationMs: ENERGY_DURATION_MS,
  durationSec: ENERGY_DURATION_SEC,
  staticCompletionSec: ENERGY_STATIC_SEC,
  accessibilityDescription:
    'A redesigned renewable energy diorama on a circular eco-island showing twin wind turbines with beacons, an eight-panel tracking solar array, a central inverter hub with an animated balance ring, a four-column battery vault, cantilevered smart buildings, and an electric shuttle gliding along a curved loop road.',
  stages: [
    {
      id: 'island',
      startSec: 0.0,
      endSec: 1.1,
      label: 'Scene 01 — Eco-Island & Wind Turbines',
      shortLabel: 'Eco-Island',
      summary: 'Circular eco-island rises with water cooling ring and twin tapered wind turbines.',
    },
    {
      id: 'solar',
      startSec: 1.1,
      endSec: 2.5,
      label: 'Scene 02 — Tracking Solar Array',
      shortLabel: 'Solar Trackers',
      summary: 'Eight monocrystalline solar panels unfold and tilt into alignment with sunlight.',
    },
    {
      id: 'storage',
      startSec: 2.5,
      endSec: 4.5,
      label: 'Scene 03 — Inverter & Battery Vault',
      shortLabel: 'Grid Storage',
      summary: 'Wind and solar feeds converge at the central inverter to charge four battery vault columns.',
    },
    {
      id: 'campus',
      startSec: 4.5,
      endSec: 6.35,
      label: 'Scene 04 — Smart Campus & EV Shuttle',
      shortLabel: 'Campus Grid',
      summary: 'Stored power illuminates smart campus towers, streetlights, and launches the EV shuttle loop.',
    },
    {
      id: 'live-loop',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 05 — Continuous Renewable Loop',
      shortLabel: 'Live Grid',
      summary: 'Turbines spin, energy beads flow continuously, and the EV shuttle loops around the island.',
    },
  ],
};
