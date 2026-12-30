import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SECTION_IDS = [
  'home',
  'about',
  'exhibition',
  'projects',
  'programme',
  'inaugural-impact-preview',
  'sponsors',
  'team',
  'gallery',
] as const;

export type HomepageSectionId = (typeof SECTION_IDS)[number];

/**
 * Tracks the currently visible homepage section anchor via IntersectionObserver
 * so the header & fullscreen catalogue menu stay accurately highlighted as the
 * visitor scrolls through the homepage sections.
 */
export function useActiveSection(): HomepageSectionId | null {
  const { pathname, hash } = useLocation();
  const [active, setActive] = useState<HomepageSectionId | null>(() =>
    pathname === '/'
      ? ((hash.slice(1) as HomepageSectionId) || 'home')
      : null,
  );

  useEffect(() => {
    if (pathname !== '/') {
      return;
    }

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    if (!window.IntersectionObserver) return;
    let observer: IntersectionObserver;
    function observeSections() {
      observer?.disconnect();
      // Root margin percentages use the viewport width even on the vertical axis.
      const top = Math.round(window.innerHeight * 0.28);
      const bottom = Math.max(0, window.innerHeight - top - 2);
      observer = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting);
        if (current) setActive(current.target.id as HomepageSectionId);
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
      elements.forEach(el => observer.observe(el));
    }
    observeSections();
    window.addEventListener('resize', observeSections);
    return () => {
      window.removeEventListener('resize', observeSections);
      observer.disconnect();
    };
  }, [pathname]);

  if (pathname === '/projects' || pathname.startsWith('/projects/')) return 'projects';
  if (pathname.replace(/\/$/, '') === '/gallery') return 'gallery';
  return pathname === '/' ? active : null;
}
