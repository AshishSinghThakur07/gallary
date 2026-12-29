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
    'Event-wide totals include projects beyond the selection available online.',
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
    ctaLabel: 'View selection',
    ctaTo: '/projects',
    status: 'confirmed',
  } satisfies ExhibitionMetric,
  secondary: {
    id: 'innovators',
    index: '02',
    value: 320,
    label: 'Student Creators',
    shortLabel: 'Creators',
    microLabel: 'COLLABORATING MAKERS',
    instrumentTag: 'Rolling Counter',
    instrument: 'odometer',
    description: 'Engineering minds collaborating to design, build and innovate.',
    ctaLabel: 'Explore showcase',
    ctaTo: '/exhibition',
    status: 'confirmed',
  } satisfies ExhibitionMetric,
  supporting: [
    {
      id: 'categories',
      index: '03',
      value: EXHIBITION_THEMES.length,
      label: 'Engineering Zones',
      shortLabel: 'Zones',
      microLabel: 'ENGINEERING DISCIPLINES',
      instrumentTag: 'Seven Zones',
      instrument: 'zone-segments',
      description: 'Seven disciplines. One shared vision for innovation.',
      ctaLabel: 'Explore zones',
      ctaTo: '/exhibition',
      status: 'confirmed',
    },
    {
      id: 'institutions',
      index: '04',
      value: 24,
      label: 'Participating Institutions',
      shortLabel: 'Institutions',
      microLabel: 'PARTICIPATING INSTITUTIONS',
      instrumentTag: 'Flip Counter',
      instrument: 'flip-counter',
      description: 'Institutional participation across the exhibition.',
      ctaLabel: 'About the exhibition',
      ctaTo: '/about',
      status: 'confirmed',
    },
    {
      id: 'stalls',
      index: '05',
      value: 42,
      label: 'Interactive Stalls',
      shortLabel: 'Stalls',
      microLabel: 'INTERACTIVE STALLS',
      instrumentTag: 'Linear Scale',
      instrument: 'segments',
      description: 'Hands-on engineering demonstrations and technology showcases.',
      ctaLabel: 'Plan your visit',
      ctaTo: '/visit',
      status: 'confirmed',
    },
  ] satisfies ExhibitionMetric[],
} as const;
