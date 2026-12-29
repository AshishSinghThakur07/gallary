import { useEffect } from 'react';
import { EVENT } from '@/config/event';
import { pageMetadata } from '@/config/pageMetadata';

export function usePageMetadata(pathname: string) {
  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const { title, description, image } = pageMetadata(cleanPath);
    document.title = title;

    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (cleanPath === '/style-guide') {
      const tag = robots ?? document.createElement('meta');
      tag.name = 'robots';
      tag.content = 'noindex, nofollow';
      tag.dataset.catalogueGuide = 'true';
      if (!robots) document.head.append(tag);
    } else if (robots?.dataset.catalogueGuide) {
      robots.remove();
    }

    // Canonical URL tied strictly to current origin (no fabricated domain).
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = new URL(cleanPath, window.location.origin).href;

    for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[data-share]')) {
      const fields = { title, description, image: new URL(image, document.baseURI).href };
      tag.content = fields[tag.dataset.share as keyof typeof fields];
    }

    // Verified structured data only — omits unconfirmed dates, prices, and emails.
    const schemaId = 'rrgi-techexpo-jsonld';
    let script = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (cleanPath === '/' || cleanPath === '/inaugural-impact') {
      if (!script) {
        script = document.createElement('script');
        script.id = schemaId;
        script.type = 'application/ld+json';
        document.head.append(script);
      }
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ExhibitionEvent',
        name: EVENT.name,
        eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
        location: { '@type': 'Place', name: EVENT.venue },
        organizer: [
          { '@type': 'Organization', name: 'RRGI' },
          { '@type': 'Organization', name: 'HACKLANCE' },
        ],
        ...(EVENT.campusDay ? { startDate: EVENT.campusDay } : {}),
        url: canonical.href,
      });
    } else if (script) {
      script.remove();
    }
  }, [pathname]);
}
