import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SECTION_IDS = [
  'home',
  'about',
  'exhibition',
  'projects',
  'innovators',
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
 * visitor scrolls through all seven sections.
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

    const visibleRatios = new Map<HomepageSectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id as HomepageSectionId;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        });

        let bestId: HomepageSectionId | null = null;
        let bestRatio = -1;
        for (const id of SECTION_IDS) {
          const ratio = visibleRatios.get(id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActive(bestId);
        }
      },
      {
        rootMargin: '-22% 0px -52% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname === '/projects' || pathname.startsWith('/projects/')) return 'projects';
  if (pathname.replace(/\/$/, '') === '/gallery') return 'gallery';
  return pathname === '/' ? active : null;
}
