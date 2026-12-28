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
    alt: 'Students inspecting a minimalist timber architectural model in a sunlit exhibition hall',
    width: 864,
    height: 1152,
    figureNumber: 'FIG. 01',
    caption: 'Spatial design & student studio showcase at RRGI Exhibition 2026.',
    credit: 'RRGI Exhibition 2026',
  },
  marqueeItems: ['LIVE DEMOS', 'CREATIVITY', 'SCIENCE & ART', 'INNOVATION', 'RRGI 2026'],
} as const;
