import { useEffect } from 'react';
import { pageMetadata } from '@/config/pageMetadata';

export function usePageMetadata(pathname: string) {
  useEffect(() => {
    const { title, description, image } = pageMetadata(pathname);
    document.title = title;
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (pathname.replace(/\/+$/, '') === '/style-guide') {
      const tag = robots ?? document.createElement('meta');
      tag.name = 'robots';
      tag.content = 'noindex, nofollow';
      tag.dataset.catalogueGuide = 'true';
      if (!robots) document.head.append(tag);
    } else if (robots?.dataset.catalogueGuide) {
      robots.remove();
    }
    for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[data-share]')) {
      const fields = { title, description, image: new URL(image, document.baseURI).href };
      tag.content = fields[tag.dataset.share as keyof typeof fields];
    }
  }, [pathname]);
}
