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
  dateStatus: 'Dates Announcing Soon',
  venue: 'Main Campus Atrium',
  headline: {
    line1: 'Ideas',
    line2Emphasis: 'Beyond',
    line3: 'Boundaries.',
  },
  introduction:
    'Experience live science experiments, bold engineering prototypes, studio art, and the brilliant young minds shaping RRGI Exhibition 2026.',
  primaryCta: {
    label: 'Explore Highlights',
    to: '/#highlights',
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
