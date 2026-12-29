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

export const GALLERY_PLATES: GalleryPlate[] = [];
