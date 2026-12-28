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
    title: 'Architectural Massing Study',
    category: 'studio',
    categoryLabel: 'Studio process',
    src: '/images/hero-exhibition-placeholder.jpg',
    alt: 'Students examining a timber architectural model',
    width: 864,
    height: 1152,
    aspect: 'portrait',
    caption: 'Scale basswood model critique in the Spatial Design Studio.',
    credit: 'Mathematics',
  },
  {
    id: 'plate-02',
    index: '02',
    title: 'Solar Benchtop Prototype',
    category: 'projects',
    categoryLabel: 'Projects',
    src: '/images/manifesto-curiosity-placeholder.jpg',
    alt: 'Students testing a tabletop solar prototype circuit',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'Hands-on irradiance testing and mechanical linkage tuning.',
    credit: 'Science',
  },
  {
    id: 'plate-03',
    index: '03',
    title: 'Robotics Assembly Bench',
    category: 'projects',
    categoryLabel: 'Projects',
    src: '/images/category-technology-placeholder.jpg',
    alt: 'Close-up of a matte black autonomous rover prototype on a birch bench',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'Autonomous rover chassis calibration before live arena runs.',
    credit: 'Technology',
  },
  {
    id: 'plate-04',
    index: '04',
    title: 'Pin-Up Critique Wall',
    category: 'studio',
    categoryLabel: 'Studio process',
    src: '/images/manifesto-creativity-placeholder.jpg',
    alt: 'Student pinning a geometric charcoal sketch to an ivory wall',
    width: 864,
    height: 1152,
    aspect: 'portrait',
    caption: 'Geometric charcoal compositions arranged across the studio wall.',
    credit: 'Creative Arts',
  },
  {
    id: 'plate-05',
    index: '05',
    title: 'Hydroponic Gallery Table',
    category: 'spaces',
    categoryLabel: 'Exhibition spaces',
    src: '/images/category-environment-placeholder.jpg',
    alt: 'Sunlit exhibition table holding a glass hydroponic planter and water model',
    width: 1344,
    height: 756,
    aspect: 'wide',
    caption: 'Closed-loop ecology table designed for clear visitor observation.',
    credit: 'Environment',
  },
  {
    id: 'plate-06',
    index: '06',
    title: 'Craft & Heritage Plinths',
    category: 'spaces',
    categoryLabel: 'Exhibition spaces',
    src: '/images/category-culture-placeholder.jpg',
    alt: 'Museum-style plinths displaying ceramics, textiles, and a wooden courtyard model',
    width: 1344,
    height: 756,
    aspect: 'landscape',
    caption: 'Handmade ceramics, woven textiles, and timber courtyard miniatures.',
    credit: 'Heritage',
  },
];
