import { EVENT } from './event';

export const SITE_BRAND = {
  fullName: EVENT.name,
  shortName: EVENT.name,
  edition: 'CATALOGUE',
} as const;

export const MENU_EDITORIAL_META = {
  statement: 'Where bold ideas step off the page and into the room.',
} as const;

/** Toggle visibility of the Student Projects section across the site. */
export const SHOW_PROJECTS = false;

const ALL_SECTION_LINKS = [
  { id: 'about', label: 'About', to: '/#about' },
  { id: 'exhibition', label: 'Themes', to: '/#exhibition' },
  { id: 'projects', label: 'Projects', to: '/#projects' },
  { id: 'programme', label: 'Programme', to: '/#programme' },
  { id: 'gallery', label: 'Gallery', to: '/#gallery' },
] as const;

export const SECTION_LINKS = ALL_SECTION_LINKS.filter(
  (link) => SHOW_PROJECTS || link.id !== 'projects',
);

const ALL_MORE_LINKS = [
  { label: 'Sponsors', to: '/#sponsors' },
  { label: 'Team', to: '/#team' },
  { label: 'All projects', to: '/projects' },
  { label: 'Full gallery', to: '/gallery' },
  { label: 'Plan your visit', to: '/visit' },
] as const;

export const MORE_LINKS = ALL_MORE_LINKS.filter(
  (link) => SHOW_PROJECTS || link.to !== '/projects',
);
