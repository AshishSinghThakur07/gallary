/**
 * Centralized navigation configuration for RRGI Exhibition 2026.
 * Single source of truth for header links, fullscreen editorial menu items,
 * and branding metadata.
 */

export interface NavDestination {
  id: string;
  index: string;
  label: string;
  to: string;
  end?: boolean;
  /** Short curatorial descriptor shown for aria hints & chapter context */
  summary: string;
  /** Optional chapter label for section framing */
  chapterLabel?: string;
}

export const SITE_BRAND = {
  fullName: 'RRGI EXHIBITION 2026',
  shortName: 'RRGI 2026',
  edition: 'SHOWCASE',
  editionNote: 'Annual Campus Showcase — RRGI Exhibition 2026',
} as const;

/**
 * Primary links rendered in the desktop header centre column.
 */
export const DESKTOP_NAV_LINKS: NavDestination[] = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    to: '/',
    end: true,
    chapterLabel: 'Welcome',
    summary: 'Flagship overview of RRGI Exhibition 2026, highlights, and live experiences.',
  },
  {
    id: 'about',
    index: '02',
    label: 'About',
    to: '/about',
    chapterLabel: 'Our Story',
    summary: 'The vision, spirit, and student-driven curiosity behind RRGI Exhibition 2026.',
  },
  {
    id: 'exhibition',
    index: '03',
    label: 'Exhibition',
    to: '/exhibition',
    chapterLabel: 'Showcase Zones',
    summary: 'Six immersive zones across science, technology, mathematics, art, environment, and heritage.',
  },
  {
    id: 'projects',
    index: '04',
    label: 'Projects',
    to: '/projects',
    chapterLabel: 'Featured Works',
    summary: 'Explore standout student investigations, live prototypes, and creative installations.',
  },
  {
    id: 'programme',
    index: '05',
    label: 'Programme',
    to: '/programme',
    chapterLabel: 'Event Schedule',
    summary: 'Plan your day around opening remarks, live demos, hall walkthroughs, and the finale.',
  },
  {
    id: 'gallery',
    index: '06',
    label: 'Gallery',
    to: '/gallery',
    chapterLabel: 'Inside the Studio',
    summary: 'Visual glimpses of student builds, design studios, and exhibition spaces.',
  },
];

export const VISIT_DESTINATION: NavDestination = {
  id: 'visit',
  index: '07',
  label: 'Visit',
  to: '/visit',
  chapterLabel: 'Plan Your Visit',
  summary: 'Campus venue details, visitor information, and frequently asked questions.',
};

/**
 * Complete ordered list shown inside the fullscreen editorial overlay menu.
 */
export const FULLSCREEN_MENU_LINKS: NavDestination[] = [
  ...DESKTOP_NAV_LINKS,
  VISIT_DESTINATION,
];

/**
 * Secondary utility links displayed in the menu footer and site colophon.
 */
export const UTILITY_NAV_LINKS: ReadonlyArray<{ label: string; to: string }> = [
  { label: 'Highlights', to: '/#highlights' },
  { label: 'Plan Your Visit', to: '/visit' },
];

/**
 * Editorial statement and exhibition details displayed in the
 * right column of the fullscreen editorial menu.
 */
export const MENU_EDITORIAL_META = {
  statement: 'Where bold ideas step off the page and into the room.',
  statementCaption: 'RRGI Exhibition 2026',
  details: [
    { label: 'Dates', value: 'Announcing Soon', note: 'Follow campus updates for the official reveal' },
    { label: 'Venue', value: 'Main Campus Atrium', note: 'Across six themed exhibition zones' },
    { label: 'Admission', value: 'Open Campus Showcase', note: 'Families, alumni, educators & guests welcome' },
  ],
  hostLabel: 'Hosted By',
  hostName: 'RRGI Campus Showcase Desk',
  hostNote: 'On-campus guidance & visitor welcome at the Main Atrium.',
} as const;
