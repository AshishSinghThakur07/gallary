/**
 * Centralized configuration for the compact interactive Exhibition Impact Report
 * (RRGI EXHIBITION 2026). Engineering Zones count derives dynamically from the
 * canonical seven-discipline interactive exhibition config.
 */
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';

export type MetricInstrument =
  | 'seven-segment'
  | 'odometer'
  | 'zone-segments'
  | 'flip-counter'
  | 'segments'
  | 'gauge'
  | 'dial'
  | 'sequence';

export interface ExhibitionMetric {
  id: string;
  index: string;
  value: number;
  label: string;
  shortLabel?: string;
  microLabel?: string;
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
    label: 'Exhibition Impact Report',
    eyebrow: 'EXHIBITION IMPACT REPORT',
    institutionTag: 'RRGI / 2026',
  },
  heading: {
    line1: 'Innovation in',
    line2Emphasis: 'Numbers.',
    line2Rest: '',
  },
  intro:
    'Celebrating engineering innovation, student creativity and ideas brought to life.',
  disclaimer: '',
  featured: {
    id: 'projects',
    index: '01',
    value: 148,
    label: 'Original Exhibits',
    shortLabel: 'Exhibits',
    microLabel: 'STUDENT-BUILT PROJECTS',
    instrumentTag: 'Digital Readout',
    instrument: 'seven-segment',
    description: 'Student-built prototypes, models and engineering innovations.',
    ctaLabel: 'Browse Projects',
    ctaTo: '/projects',
    status: 'confirmed',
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