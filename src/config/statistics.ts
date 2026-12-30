import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';
import { PROGRAMME_PHASES } from './programme';
import { SHOW_PROJECTS } from './navigation';

export interface ExhibitionMetric {
  id: string;
  value: number;
  label: string;
  instrument:
    | 'seven-segment'
    | 'odometer'
    | 'zone-segments'
    | 'flip-counter'
    | 'segments'
    | 'chronometer';
  ctaTo?: string;
}

export const METRICS: ExhibitionMetric[] = [
  { id: 'projects', value: 148, label: 'Original exhibits', instrument: 'seven-segment', ctaTo: SHOW_PROJECTS ? '/projects' : undefined },
  { id: 'innovators', value: 320, label: 'Student creators', instrument: 'odometer' },
  { id: 'categories', value: EXHIBITION_THEMES.length, label: 'Engineering themes', instrument: 'zone-segments', ctaTo: '/#exhibition' },
  { id: 'institutions', value: 24, label: 'Participating institutions', instrument: 'flip-counter' },
  { id: 'stalls', value: 42, label: 'Interactive stalls', instrument: 'segments', ctaTo: '/visit' },
  { id: 'days', value: PROGRAMME_PHASES.length, label: 'Exhibition days', instrument: 'chronometer', ctaTo: '/#programme' },
];
