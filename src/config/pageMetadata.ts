import { EVENT } from './event.ts';
import { ALL_PROJECTS } from './projects.ts';

function page(label: string, description: string, image = '/images/hero-exhibition-placeholder.jpg') {
  return { title: label + ' | ' + EVENT.name, description, image };
}

// The browser and the static HTML used by link previews share the same copy.
const pages = new Map([
  ['/', page('Exhibition catalogue', 'Discover seven engineering disciplines, student projects and demonstrations at the ' + EVENT.venue + '.')],
  ['/projects', page('Student projects', 'Browse the online selection of student-built exhibits by title or subject.')],
  ['/gallery', page('Photo gallery', 'See the prototypes, studio work and spaces behind the exhibition.', '/images/category-technology-placeholder.jpg')],
  ['/inaugural-impact', page('Inaugural Season — The Beginning of a Legacy', 'Explore the inaugural archive, institutional contributions, and milestones of ' + EVENT.name + ', hosted by RRGI and HACKLANCE.')],
  ['/visit', page('Plan your visit', EVENT.venue + ' · ' + EVENT.admission + '. Find the programme, access information and visitor FAQs.')],
  ['/style-guide', page('Style guide', 'A reference for the exhibition’s typography, colours and interface components.')],
]);
for (const project of ALL_PROJECTS) {
  pages.set(project.to, page(project.title, project.description, project.media.src));
}

export const pagePaths = Array.from(pages.keys());

export function pageMetadata(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path.startsWith('/projects/') && !pages.has(path)) {
    return page('Exhibit unavailable', 'Find another student project in the exhibition catalogue.');
  }
  return pages.get(path) ?? page('Page not found', 'Return to the exhibition or browse student projects.');
}
