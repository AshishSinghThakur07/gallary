import { EVENT } from './event';

/**
 * Centralized Hero configuration for RRGI Exhibition 2026.
 */

export const HERO_CONTENT = {
  brand: {
    institution: 'RRGI',
    name: 'Exhibition',
    year: '2026',
  },
  eyebrow: 'RRGI Exhibition 2026',
  edition: 'ANNUAL SHOWCASE',
  dateStatus: EVENT.date,
  venue: EVENT.venue,
  headline: {
    line1: 'Ideas',
    line2Emphasis: 'Beyond',
    line3: 'Boundaries.',
  },
  introduction:
    'Meet the students behind working prototypes and live demonstrations across seven engineering disciplines at RRGI Exhibition 2026.',
  primaryCta: {
    label: 'Explore Exhibition',
    to: '/#exhibition',
  },
  secondaryCta: {
    label: 'Plan Your Visit',
    to: '/visit',
  },
  media: {
    src: '/images/hero-exhibition-placeholder.jpg',
    alt: 'Two students studying a timber model beside a tall window',
    width: 864,
    height: 1152,
    figureNumber: 'FIG. 01',
    caption: 'Two students examine a scale model by the window.',
    credit: 'RRGI Exhibition 2026',
  },
  marqueeItems: ['Day 1 · Online', 'PPT preparation', 'Idea submission', 'Day 2 · On campus', 'Opening ceremony', 'Exhibits & live demos', 'Closing ceremony'],
} as const;
