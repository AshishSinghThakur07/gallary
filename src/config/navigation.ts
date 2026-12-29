import { CHAPTER, EVENT } from './event';

/**
 * Centralized seven-section SPA navigation configuration for RRGI Exhibition 2026.
 * Single source of truth for header links, fullscreen catalogue menu items,
 * footer links, and branding metadata.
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
  fullName: 'RRGI TECHEXPO',
  shortName: 'RRGI TECHEXPO',
  edition: 'CATALOGUE',
  editionNote: 'Annual Campus Showcase — RRGI TECHEXPO',
} as const;

/**
 * Exact seven semantic SPA section links rendered in GlobalHeader,
 * FullscreenMenu, and the Grand Footer.
 */
export const DESKTOP_NAV_LINKS: NavDestination[] = [
  {
    id: 'home',
    index: CHAPTER.home,
    label: 'Home',
    to: '/#home',
    chapterLabel: 'The Grand Entrance',
    summary: 'Flagship entrance and overview of RRGI TECHEXPO.',
  },
  {
    id: 'about',
    index: CHAPTER.about,
    label: 'About',
    to: '/#about',
    chapterLabel: 'Ideas Beyond Boundaries',
    summary: 'The exhibition manifesto, pillars, and verified showcase scale.',
  },
  {
    id: 'exhibition',
    index: CHAPTER.exhibition,
    label: 'Exhibition',
    to: '/#exhibition',
    chapterLabel: 'Explore the Exhibition',
    summary: 'Seven engineering disciplines across computing, robotics, mechanical, electronics, civil, biotech, and energy.',
  },
  {
    id: 'projects',
    index: CHAPTER.projects,
    label: 'Projects',
    to: '/#projects',
    chapterLabel: 'Innovation on Display',
    summary: 'Curated student prototypes, architectural models, and live installations.',
  },
  {
    id: 'innovators',
    index: CHAPTER.innovators,
    label: 'Innovators',
    to: '/#innovators',
    chapterLabel: 'Minds Behind the Ideas',
    summary: 'Student creator collectives and institutional leadership message.',
  },
  {
    id: 'programme',
    index: CHAPTER.programme,
    label: 'Programme',
    to: '/#programme',
    chapterLabel: 'Two-day programme',
    summary: 'Online idea submissions on Day 1 and the campus exhibition on Day 2.',
  },
  {
    id: 'gallery',
    index: CHAPTER.gallery,
    label: 'Gallery',
    to: '/#gallery',
    chapterLabel: 'Moments, Memories & Invitation',
    summary: 'Photographic archive plates and the visitor invitation.',
  },
];

export const VISIT_DESTINATION: NavDestination = {
  id: 'visit',
  index: CHAPTER.visit,
  label: 'Visit',
  to: '/visit',
  chapterLabel: 'Plan Your Visit',
  summary: 'Campus venue details, visitor information, and frequently asked questions.',
};

/**
 * Complete ordered list shown inside the fullscreen editorial menu.
 */
export const FULLSCREEN_MENU_LINKS: NavDestination[] = [...DESKTOP_NAV_LINKS];

/**
 * Supporting functional directory & visitor links displayed in the menu footer
 * and Grand Footer.
 */
export const UTILITY_NAV_LINKS: ReadonlyArray<{ label: string; to: string }> = [
  { label: 'Inaugural Impact', to: '/inaugural-impact' },
  { label: 'Sponsors & Partners', to: '/#sponsors' },
  { label: 'Our Team', to: '/#team' },
  { label: 'All Projects', to: '/projects' },
  { label: 'Full Gallery', to: '/gallery' },
  { label: 'Plan Your Visit', to: '/visit' },
];

/**
 * Editorial statement and exhibition details displayed in the
 * right column of the fullscreen editorial menu.
 */
export const MENU_EDITORIAL_META = {
  statement: 'Where bold ideas step off the page and into the room.',
  statementCaption: 'RRGI TECHEXPO',
  details: [
    { label: 'Dates', value: EVENT.date, note: 'Follow campus updates for the official reveal' },
    { label: 'Venue', value: EVENT.venue, note: 'Across seven engineering disciplines' },
    { label: 'Admission', value: EVENT.admission, note: 'Families, alumni, educators & guests welcome' },
  ],
  hostLabel: 'Hosted By',
  hostName: 'RRGI Campus Showcase Desk',
  hostNote: 'Visitor guidance at the ' + EVENT.venue + '.',
} as const;
