import { SITE_BRAND } from '@/config/navigation';
import {
  BOOTH_EXHIBIT_THEMES,
  type ExhibitThemeId,
} from '../config/exhibitConfig';
import type { BoothConfig } from '../types/scene.types';

export interface StallBrandingSpec {
  readonly boothId: BoothConfig['id'];
  readonly code: string;
  readonly stallId: string;
  readonly theme: ExhibitThemeId;
  readonly category: string;
  readonly subtitle: string;
  readonly manifesto: string;
  readonly exhibitPlateTitle: string;
  readonly counterPlateTitle?: string;
}

/**
 * Single authoritative configuration for physical 3D exhibition branding,
 * signage, backwall technical graphics, counter plates, floor wayfinding, and
 * robotic arm industrial markings.
 *
 * All booth names are mapped 1:1 to the actual 3D exhibits configured in
 * `exhibitConfig.ts` (BOOTH_EXHIBIT_THEMES).
 */
export const exhibitionBranding = {
  eventName: SITE_BRAND.fullName,
  institution: 'RRGI',
  eventWord: 'EXHIBITION',
  year: '2026',

  palette: {
    navy: '#243354',
    deepNavy: '#101B35',
    navyPlate: '#1A2847',
    ivory: '#F7F4EC',
    orange: '#FF8500',
    red: '#C93632',
    metal: '#68717D',
    charcoal: '#171A20',
    mutedIvory: 'rgba(247, 244, 236, 0.78)',
  },

  fontFamily: {
    display:
      '"Space Grotesk Variable", "Space Grotesk", "Manrope Variable", system-ui, sans-serif',
    body: '"Manrope Variable", "Manrope", system-ui, sans-serif',
  },

  entrance: {
    title: SITE_BRAND.fullName,
    leftPillar: 'RRGI',
    rightPillar: '2026',
    floorEntryLabel: 'ENTRY',
    fascia: {
      height: 0.44,
      depth: 0.09,
      extrusionLayers: 4,
      extrusionTotalDepth: 0.018,
    },
  },

  robot: {
    institution: 'RRGI',
    division: 'ROBOTICS LAB',
    unitId: 'AN-08',
    pickupCode: 'STN-01',
    pickupLabel: 'CPU TRAY',
  },

  stalls: {
    'booth-a': {
      boothId: 'booth-a',
      code: 'A',
      stallId: 'A01',
      theme: BOOTH_EXHIBIT_THEMES['booth-a'],
      category: 'ROBOTICS',
      subtitle: 'Automation & Intelligent Machines',
      manifesto: 'Precision. Automation. Innovation.',
      exhibitPlateTitle: 'ROBOTIC MANIPULATOR',
      counterPlateTitle: 'CONTROL CONSOLE',
    },
    'booth-b': {
      boothId: 'booth-b',
      code: 'B',
      stallId: 'B01',
      theme: BOOTH_EXHIBIT_THEMES['booth-b'],
      category: 'RENEWABLE ENERGY',
      subtitle: 'Solar & Wind Sustainability',
      manifesto: 'Clean Power. Engineered Scale.',
      exhibitPlateTitle: 'SOLAR & WIND ARRAY',
    },
    'booth-c': {
      boothId: 'booth-c',
      code: 'C',
      stallId: 'C01',
      theme: BOOTH_EXHIBIT_THEMES['booth-c'],
      category: 'SPACE TECHNOLOGY',
      subtitle: 'Orbital Systems & Satellites',
      manifesto: 'Telemetry. Orbit. Discovery.',
      exhibitPlateTitle: 'ORBITAL SATELLITE',
    },
    'booth-d': {
      boothId: 'booth-d',
      code: 'D',
      stallId: 'D01',
      theme: BOOTH_EXHIBIT_THEMES['booth-d'],
      category: 'ELECTRONICS',
      subtitle: 'Circuits & Microprocessors',
      manifesto: 'Silicon. Logic. Precision.',
      exhibitPlateTitle: 'MICROPROCESSOR ASSEMBLY',
    },
    'booth-e': {
      boothId: 'booth-e',
      code: 'E',
      stallId: 'E01',
      theme: BOOTH_EXHIBIT_THEMES['booth-e'],
      category: 'INFRASTRUCTURE',
      subtitle: 'Smart Cities & Civil Systems',
      manifesto: 'Structure. Mobility. Resilience.',
      exhibitPlateTitle: 'URBAN BRIDGE SYSTEM',
    },
    'booth-f': {
      boothId: 'booth-f',
      code: 'F',
      stallId: 'F01',
      theme: BOOTH_EXHIBIT_THEMES['booth-f'],
      category: 'COMPUTING',
      subtitle: 'Systems & Data Architecture',
      manifesto: 'Compute. Architecture. Scale.',
      exhibitPlateTitle: 'COMPUTE CLUSTER',
      counterPlateTitle: 'SYSTEMS DESK',
    },
  } satisfies Readonly<Record<BoothConfig['id'], StallBrandingSpec>>,
} as const;
