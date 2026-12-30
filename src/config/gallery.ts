export type GalleryFilterId = 'all' | 'projects' | 'studio' | 'spaces';

export interface GalleryPlate {
  id: string;
  title: string;
  category: Exclude<GalleryFilterId, 'all'>;
  src: string;
  alt: string;
  sizes?: string;
  width: number;
  height: number;
}

export const GALLERY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Projects' },
  { id: 'studio', label: 'Studio' },
  { id: 'spaces', label: 'Spaces' },
] as const;

export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'plate-05',
    title: 'Across the gallery',
    category: 'spaces',
    src: '/images/category-environment-placeholder.jpg',
    alt: 'Visitors in a sunlit gallery with a planted model in a glass tank in the foreground',
    sizes: '(min-width: 1600px) 736px, (min-width: 1024px) 46vw, 94vw',
    width: 1344,
    height: 756,
  },
  {
    id: 'plate-01',
    title: 'A closer look',
    category: 'studio',
    src: '/images/hero-exhibition-placeholder.jpg',
    alt: 'Two students studying a timber model beside a tall window',
    sizes: '(min-width: 1600px) 368px, (min-width: 1024px) 23vw, 46vw',
    width: 864,
    height: 1152,
  },
  {
    id: 'plate-02',
    title: 'At the workbench',
    category: 'projects',
    src: '/images/manifesto-curiosity-placeholder.jpg',
    alt: 'Two students arranging small pieces on a wooden tabletop model',
    sizes: '(min-width: 1600px) 368px, (min-width: 1024px) 23vw, 46vw',
    width: 1344,
    height: 756,
  },
  {
    id: 'plate-03',
    title: 'Robotics assembly bench',
    category: 'projects',
    src: '/images/category-technology-placeholder.jpg',
    alt: 'Hands adjusting a circuit board beside a black four-wheel rover',
    sizes: '(min-width: 1600px) 368px, (min-width: 1024px) 23vw, 94vw',
    width: 1344,
    height: 756,
  },
  {
    id: 'plate-06',
    title: 'Materials on display',
    category: 'spaces',
    src: '/images/category-culture-placeholder.jpg',
    alt: 'Ceramic vessels and wooden architectural models on display tables',
    sizes: '(min-width: 1600px) 864px, (min-width: 1024px) 54vw, 46vw',
    width: 1344,
    height: 756,
  },
  {
    id: 'plate-04',
    title: 'Pinning up a study',
    category: 'studio',
    src: '/images/manifesto-creativity-placeholder.jpg',
    alt: 'Hands pinning a geometric drawing to a pale wall',
    sizes: '(min-width: 1600px) 624px, (min-width: 1024px) 39vw, 46vw',
    width: 864,
    height: 1152,
  },
];
