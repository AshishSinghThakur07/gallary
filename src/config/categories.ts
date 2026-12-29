import { CHAPTER } from './event';

/**
 * Project subjects retain their original IDs for saved directory links. Hall wayfinding uses EXHIBITION_THEMES.
 */

export type CategoryVariant =
  | 'split-right'
  | 'split-left'
  | 'typography-led'
  | 'editorial-collage'
  | 'cinematic-photo';

export type CategoryGraphicType =
  | 'orbital'
  | 'circuit'
  | 'geometry'
  | 'expression'
  | 'organic'
  | 'symmetry';

export interface ExhibitionCategory {
  id: string;
  index: string;
  title: string;
  description: string;
  ctaLabel: string;
  to: string;
  surface: 'ivory' | 'navy';
  variant: CategoryVariant;
  accent: 'orange' | 'red';
  graphicType: CategoryGraphicType;
  projectCount?: number;
  media: {
    src: string;
    alt: string;
    width: number;
    height: number;
    figureNumber: string;
    caption: string;
    credit: string;
  };
}

export const CATEGORIES_INTRO = {
  chapterIndex: CHAPTER.exhibition,
  chapterLabel: 'Project subjects',
  heading: {
    line1: 'Many ideas.',
    line2Emphasis: 'One',
    line2Rest: ' Campus.',
  },
  description:
    'Move seamlessly from live robotics and applied physics to architectural geometry, bold studio art, sustainable ecosystems, and living heritage.',
} as const;

export const EXHIBITION_CATEGORIES: ExhibitionCategory[] = [
  {
    id: 'science',
    index: '01',
    title: 'Science',
    description:
      'Step right up to live physics apparatuses, optical illusions, material experiments, and testable hypotheses presented by the students who built them.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'ivory',
    variant: 'split-right',
    accent: 'orange',
    graphicType: 'orbital',
    media: {
      src: '/images/manifesto-curiosity-placeholder.jpg',
      alt: 'Brass microscope on an ivory workbench',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 01',
      caption: 'Optics and observation',
      credit: 'Science',
    },
  },
  {
    id: 'technology',
    index: '02',
    title: 'Technology',
    description:
      'Watch autonomous rovers navigate live tracks, interact with smart microcontroller builds, and explore practical engineering built for tomorrow.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'navy',
    variant: 'split-left',
    accent: 'orange',
    graphicType: 'circuit',
    media: {
      src: '/images/category-technology-placeholder.jpg',
      alt: 'Four-wheel rover with exposed electronics',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 02',
      caption: 'Robotics on four wheels',
      credit: 'Technology',
    },
  },
  {
    id: 'mathematics',
    index: '03',
    title: 'Mathematics',
    description:
      'See abstract numbers take physical shape through timber architectural pavilions, algorithmic patterns, and hands-on geometric puzzles.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'ivory',
    variant: 'typography-led',
    accent: 'orange',
    graphicType: 'geometry',
    media: {
      src: '/images/hero-exhibition-placeholder.jpg',
      alt: 'Curved timber lattice pavilion model',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 03',
      caption: 'Geometry in timber',
      credit: 'Mathematics',
    },
  },
  {
    id: 'creative-arts',
    index: '04',
    title: 'Creative Arts',
    description:
      'Original painting, printmaking, sculptural form, charcoal studies, and mixed-media installations curated like an active contemporary gallery.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'ivory',
    variant: 'editorial-collage',
    accent: 'red',
    graphicType: 'expression',
    media: {
      src: '/images/manifesto-creativity-placeholder.jpg',
      alt: 'Charcoal and terracotta drawing on textured paper',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 04',
      caption: 'A study in line and colour',
      credit: 'Creative Arts',
    },
  },
  {
    id: 'environment',
    index: '05',
    title: 'Environment',
    description:
      'Discover passive cooling systems, indoor hydroponic setups, water filtration models, and climate-conscious designs built for resilient cities.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'ivory',
    variant: 'cinematic-photo',
    accent: 'orange',
    graphicType: 'organic',
    media: {
      src: '/images/category-environment-placeholder.jpg',
      alt: 'Miniature solar panel beside a potted seedling',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 05',
      caption: 'A small solar installation',
      credit: 'Environment',
    },
  },
  {
    id: 'culture-heritage',
    index: '06',
    title: 'Culture & Heritage',
    description:
      'Celebrate regional identity and shared memory through woven textile displays, handcrafted ceramics, oral histories, and courtyard miniatures.',
    ctaLabel: 'Plan Your Visit',
    to: '/visit',
    surface: 'navy',
    variant: 'split-right',
    accent: 'orange',
    graphicType: 'symmetry',
    media: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Carved floral printing block and patterned linen',
      width: 410,
      height: 619,
      figureNumber: 'SUBJECT 06',
      caption: 'Traditional block printing',
      credit: 'Heritage',
    },
  },
];
