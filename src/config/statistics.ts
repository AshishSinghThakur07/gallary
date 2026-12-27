/**
 * Centralized configuration for the "Exhibition in Numbers" showcase scale section.
 */

export type MetricInstrument =
  | 'seven-segment'
  | 'odometer'
  | 'gauge'
  | 'dial'
  | 'segments'
  | 'sequence';

export interface ExhibitionMetric {
  id: string;
  index: string;
  value: number;
  label: string;
  shortLabel?: string;
  instrumentTag?: string;
  instrument?: MetricInstrument;
  description?: string;
  prefix?: string;
  suffix?: string;
  locale?: string;
  ctaLabel?: string;
  ctaTo?: string;
  status: 'demo' | 'confirmed';
}

export const STATISTICS_CONTENT = {
  chapter: {
    index: '03',
    label: 'Showcase Scale',
  },
  heading: {
    line1: 'Big Ideas.',
    line2Emphasis: 'Bigger',
    line2Rest: ' Moments.',
  },
  intro:
    'A campus-wide celebration of making, invention, and live discovery — live counts mapped across every zone.',
  disclaimer: '',
  featured: {
    id: 'projects',
    index: '01',
    value: 148,
    label: 'Original Exhibits',
    shortLabel: 'Exhibits',
    instrumentTag: 'Digital Readout',
    instrument: 'seven-segment',
    description:
      'Working prototypes, scientific apparatuses, architectural models, and studio installations built by students.',
    ctaLabel: 'Browse Projects',
    ctaTo: '/projects',
    status: 'confirmed',
  } satisfies ExhibitionMetric,
  secondary: {
    id: 'innovators',
    index: '02',
    value: 320,
    label: 'Student Creators',
    shortLabel: 'Creators',
    instrumentTag: 'Odometer Counter',
    instrument: 'odometer',
    description:
      'Collaborating in teams to design, build, test, and pitch their projects live to visitors.',
    ctaLabel: 'Explore Showcase',
    ctaTo: '/exhibition',
    status: 'confirmed',
  } satisfies ExhibitionMetric,
  supporting: [
    {
      id: 'categories',
      index: '03',
      value: 6,
      label: 'Themed Zones',
      shortLabel: 'Zones',
      instrumentTag: 'Zone Gauge',
      instrument: 'gauge',
      description: 'Science, Technology, Mathematics, Creative Arts, Environment & Heritage.',
      ctaLabel: 'Explore Zones',
      ctaTo: '/exhibition',
      status: 'confirmed',
    },
    {
      id: 'classes',
      index: '04',
      value: 24,
      label: 'Participating Classes',
      shortLabel: 'Classes',
      instrumentTag: 'Radial Dial',
      instrument: 'dial',
      description: 'Cross-grade talent united under one roof across the Main Campus Atrium.',
      ctaLabel: 'About the Show',
      ctaTo: '/about',
      status: 'confirmed',
    },
    {
      id: 'stalls',
      index: '05',
      value: 42,
      label: 'Interactive Stalls',
      shortLabel: 'Stalls',
      instrumentTag: 'Linear Scale',
      instrument: 'segments',
      description: 'Hands-on lab stations, demonstration tables, and gallery pin-up walls.',
      ctaLabel: 'Plan Your Visit',
      ctaTo: '/visit',
      status: 'confirmed',
    },
  ] satisfies ExhibitionMetric[],
} as const;
