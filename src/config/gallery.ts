import { CHAPTER } from './event';

/**
 * Centralized gallery photography configuration for RRGI Exhibition 2026.
 */

export type GalleryFilterId = 'all' | 'projects' | 'studio' | 'spaces';

export interface GalleryPlate {
  id: string;
  index: string;
  title: string;
  category: Exclude<GalleryFilterId, 'all'>;
  categoryLabel: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  aspect: 'portrait' | 'landscape' | 'wide';
  caption: string;
  credit: string;
}

export const GALLERY_INTRO = {
  chapterIndex: CHAPTER.gallery,
  chapterLabel: 'Inside the Showcase',
  heading: {
    line1: 'Moments That',
    line2Emphasis: 'Inspire.',
  },
  description:
    'A closer look at the prototypes, studio pin-ups, and gallery spaces bringing RRGI Exhibition 2026 to life.',
  filters: [
    { id: 'all', label: 'All plates' },
    { id: 'projects', label: 'Projects' },
    { id: 'studio', label: 'Studio process' },
    { id: 'spaces', label: 'Exhibition spaces' },
  ] as const,
} as const;

export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'plate-01',
    index: '01',
    title: 'A closer look',
    category: 'studio',
    categoryLabel: 'Studio process',
    src: '/images/hero-exhibition-placeholder.jpg',
    alt: 'Two students studying a timber model beside a tall window',
    width: 864,
    height: 1152,
    aspect: 'portrait',
    caption: 'Two students examine a scale model by the window.',
    credit: 'Mathematics',
  },
  {
    id: 'plate-02',
    index: '02',
    title: 'At the workbench',
    category: 'projects',
    categoryLabel: 'Projects',
    src: '/images/manifesto-curiosity-placeholder.jpg',
    alt: 'Two students arranging small pieces on a wooden tabletop model',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'A tabletop model takes shape, piece by piece.',
    credit: 'Studio process',
  },
  {
    id: 'plate-03',
    index: '03',
    title: 'Robotics assembly bench',
    category: 'projects',
    categoryLabel: 'Projects',
    src: '/images/category-technology-placeholder.jpg',
    alt: 'Hands adjusting a circuit board beside a black four-wheel rover',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'A circuit board sits beside a four-wheel rover.',
    credit: 'Technology',
  },
  {
    id: 'plate-04',
    index: '04',
    title: 'Pinning up a study',
    category: 'studio',
    categoryLabel: 'Studio process',
    src: '/images/manifesto-creativity-placeholder.jpg',
    alt: 'Hands pinning a geometric drawing to a pale wall',
    width: 864,
    height: 1152,
    aspect: 'portrait',
    caption: 'A geometric study goes up on the studio wall.',
    credit: 'Creative Arts',
  },
  {
    id: 'plate-05',
    index: '05',
    title: 'Across the gallery',
    category: 'spaces',
    categoryLabel: 'Exhibition spaces',
    src: '/images/category-environment-placeholder.jpg',
    alt: 'Visitors in a sunlit gallery with a planted model in a glass tank in the foreground',
    width: 1344,
    height: 756,
    aspect: 'wide',
    caption: 'Visitors gather around the exhibition tables in a sunlit hall.',
    credit: 'Gallery floor',
  },
  {
    id: 'plate-06',
    index: '06',
    title: 'Materials on display',
    category: 'spaces',
    categoryLabel: 'Exhibition spaces',
    src: '/images/category-culture-placeholder.jpg',
    alt: 'Ceramic vessels and wooden architectural models on display tables',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'Ceramics and wooden models share the gallery floor.',
    credit: 'Heritage',
  },
];
