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
    ctaLabel: 'Explore Science',
    to: '/projects?category=science',
    surface: 'ivory',
    variant: 'split-right',
    accent: 'orange',
    graphicType: 'orbital',
    media: {
      src: '/images/manifesto-curiosity-placeholder.jpg',
      alt: 'Two students arranging small pieces on a wooden tabletop model',
      width: 1344,
      height: 756,
      figureNumber: 'SUBJECT 01',
      caption: 'A tabletop model takes shape, piece by piece.',
      credit: 'Science',
    },
  },
  {
    id: 'technology',
    index: '02',
    title: 'Technology',
    description:
      'Watch autonomous rovers navigate live tracks, interact with smart microcontroller builds, and explore practical engineering built for tomorrow.',
    ctaLabel: 'Discover Technology',
    to: '/projects?category=technology',
    surface: 'navy',
    variant: 'split-left',
    accent: 'orange',
    graphicType: 'circuit',
    media: {
      src: '/images/category-technology-placeholder.jpg',
      alt: 'Hands adjusting a circuit board beside a black four-wheel rover',
      width: 1344,
      height: 756,
      figureNumber: 'SUBJECT 02',
      caption: 'A circuit board sits beside a four-wheel rover.',
      credit: 'Technology',
    },
  },
  {
    id: 'mathematics',
    index: '03',
    title: 'Mathematics',
    description:
      'See abstract numbers take physical shape through timber architectural pavilions, algorithmic patterns, and hands-on geometric puzzles.',
    ctaLabel: 'Explore Mathematics',
    to: '/projects?category=mathematics',
    surface: 'ivory',
    variant: 'typography-led',
    accent: 'orange',
    graphicType: 'geometry',
    media: {
      src: '/images/hero-exhibition-placeholder.jpg',
      alt: 'Two students studying a timber model beside a tall window',
      width: 864,
      height: 1152,
      figureNumber: 'SUBJECT 03',
      caption: 'Two students examine a scale model by the window.',
      credit: 'Mathematics',
    },
  },
  {
    id: 'creative-arts',
    index: '04',
    title: 'Creative Arts',
    description:
      'Original painting, printmaking, sculptural form, charcoal studies, and mixed-media installations curated like an active contemporary gallery.',
    ctaLabel: 'View Creative Arts',
    to: '/projects?category=creative-arts',
    surface: 'ivory',
    variant: 'editorial-collage',
    accent: 'red',
    graphicType: 'expression',
    media: {
      src: '/images/manifesto-creativity-placeholder.jpg',
      alt: 'Hands pinning a geometric drawing to a pale wall',
      width: 864,
      height: 1152,
      figureNumber: 'SUBJECT 04',
      caption: 'A geometric study goes up on the studio wall.',
      credit: 'Creative Arts',
    },
  },
  {
    id: 'environment',
    index: '05',
    title: 'Environment',
    description:
      'Discover passive cooling systems, indoor hydroponic setups, water filtration models, and climate-conscious designs built for resilient cities.',
    ctaLabel: 'Explore Environment',
    to: '/projects?category=environment',
    surface: 'ivory',
    variant: 'cinematic-photo',
    accent: 'orange',
    graphicType: 'organic',
    media: {
      src: '/images/category-environment-placeholder.jpg',
      alt: 'Visitors in a sunlit gallery with a planted model in a glass tank in the foreground',
      width: 1344,
      height: 756,
      figureNumber: 'SUBJECT 05',
      caption: 'Visitors gather around the exhibition tables in a sunlit hall.',
      credit: 'Environment',
    },
  },
  {
    id: 'culture-heritage',
    index: '06',
    title: 'Culture & Heritage',
    description:
      'Celebrate regional identity and shared memory through woven textile displays, handcrafted ceramics, oral histories, and courtyard miniatures.',
    ctaLabel: 'Explore Heritage',
    to: '/projects?category=culture-heritage',
    surface: 'navy',
    variant: 'split-right',
    accent: 'orange',
    graphicType: 'symmetry',
    media: {
      src: '/images/category-culture-placeholder.jpg',
      alt: 'Ceramic vessels and wooden architectural models on display tables',
      width: 1344,
      height: 756,
      figureNumber: 'SUBJECT 06',
      caption: 'Ceramics and wooden models share the gallery floor.',
      credit: 'Heritage',
    },
  },
];
