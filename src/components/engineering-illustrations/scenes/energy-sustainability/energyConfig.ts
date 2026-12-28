import type {
  IllustrationDefinition,
  ResponsiveCameraRigConfig,
  Vec3,
} from '../../types/illustration.types';

/**
 * Single authoritative dimensions for IA-07: Energy & Sustainability.
 * Compact architectural scale-model base top sits strictly at y = 0.000.
 * Demonstrates Generation (Wind + Solar) -> Conversion -> Storage -> Consumption.
 */
export const ENERGY_DURATION_MS = 7000;
export const ENERGY_DURATION_SEC = 7.0;
export const ENERGY_STATIC_SEC = 5.95;

export const ENERGY_LAYOUT = {
  floorY: -0.18,
  baseWidth: 4.3,
  baseDepth: 2.24,
  baseThickness: 0.18, // y: [-0.180, 0.000]
  turbines: [
    { id: 'wt-a', pos: [-1.52, 0.0, -0.44] as Vec3, towerH: 1.48, rotorR: 0.56, phaseOffset: 0.0 },
    { id: 'wt-b', pos: [-1.08, 0.0, 0.36] as Vec3, towerH: 1.22, rotorR: 0.48, phaseOffset: 0.7 },
  ] as const,
  solarOrigin: [-0.28, 0.0, 0.52] as Vec3,
  converterPos: [-0.06, 0.0, -0.42] as Vec3,
  batteryPos: [0.62, 0.0, -0.42] as Vec3,
  buildings: [
    { id: 'b-tall', pos: [1.54, 0.0, -0.36] as Vec3, w: 0.56, h: 0.88, d: 0.58 },
    { id: 'b-low', pos: [1.46, 0.0, 0.42] as Vec3, w: 0.62, h: 0.54, d: 0.5 },
  ] as const,
  evChargerPos: [0.96, 0.0, 0.54] as Vec3,
  streetLights: [
    [0.88, 0.0, 0.12] as Vec3,
    [1.18, 0.0, -0.04] as Vec3,
  ] as const,
} as const;

export const ENERGY_CAMERA_RIG: ResponsiveCameraRigConfig = {
  desktop: {
    position: [1.65, 2.55, 5.75],
    target: [0.06, 0.52, 0.04],
    fov: 35,
  },
  mobile: {
    position: [1.95, 3.05, 6.95],
    target: [0.06, 0.52, 0.04],
    fov: 39,
  },
  minAspectForDesktop: 1.22,
};

export const ENERGY_DEFINITION: IllustrationDefinition = {
  id: 'energy-sustainability',
  zoneCode: 'ZONE 07',
  title: 'Energy & Sustainability',
  subtitle: 'Powering Tomorrow',
  description:
    'Explore renewable energy generation, smart storage and sustainable infrastructure.',
  frameMetaLeft: 'ZONE 07 / ENERGY & SUSTAINABILITY',
  frameMetaRight: 'ENGINEERING ILLUSTRATION',
  caption: 'Conceptual renewable energy generation, storage and distribution system.',
  durationMs: ENERGY_DURATION_MS,
  durationSec: ENERGY_DURATION_SEC,
  staticCompletionSec: ENERGY_STATIC_SEC,
  accessibilityDescription:
    'A conceptual renewable energy system combining two wind turbines and a photovoltaic solar array feeding power conversion equipment, a four-module battery energy storage enclosure, and electricity distribution illuminating miniature buildings, streetlights and an EV charging station.',
  stages: [
    {
      id: 'reveal',
      startSec: 0.0,
      endSec: 0.8,
      label: 'Scene 01 — Renewable Energy Ecosystem Reveal',
      shortLabel: 'Ecosystem Reveal',
      summary:
        'Two horizontal-axis wind turbines, solar array, converter, battery storage and infrastructure appear in balance.',
    },
    {
      id: 'wind',
      startSec: 0.8,
      endSec: 1.75,
      label: 'Scene 02 — Wind Energy Activation',
      shortLabel: 'Wind Generation',
      summary:
        'Wind turbine blades accelerate smoothly around their rotor hubs as power flows toward conversion.',
    },
    {
      id: 'solar',
      startSec: 1.75,
      endSec: 2.7,
      label: 'Scene 03 — Solar Energy Activation',
      shortLabel: 'Solar Generation',
      summary:
        'A warm directional sunlight sweep highlights the photovoltaic grid while generated power routes to the inverter.',
    },
    {
      id: 'conversion',
      startSec: 2.7,
      endSec: 3.8,
      label: 'Scene 04 — Energy Conversion and Integration',
      shortLabel: 'Power Conversion',
      summary:
        'Wind and solar feeds converge at the shared electrical conversion cabinet for regulated distribution.',
    },
    {
      id: 'storage',
      startSec: 3.8,
      endSec: 4.85,
      label: 'Scene 05 — Battery Energy Storage',
      shortLabel: 'Battery Storage',
      summary:
        'Electricity charges four sequential modular compartments inside the industrial battery enclosure.',
    },
    {
      id: 'infrastructure',
      startSec: 4.85,
      endSec: 6.35,
      label: 'Scene 06 — Sustainable Infrastructure Activation',
      shortLabel: 'Grid Active',
      summary:
        'Stored energy distributes cleanly to illuminate buildings, streetlights and the EV charging pedestal.',
    },
    {
      id: 'restore',
      startSec: 6.35,
      endSec: 7.0,
      label: 'Scene 07 — Seamless Loop Restoration',
      shortLabel: 'Resetting Cycle',
      summary:
        'Indicators dim gently while turbine rotors complete exact periodicity back to the opening composition.',
    },
  ],
};
