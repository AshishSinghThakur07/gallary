import { useEffect } from 'react';
import { pageMetadata } from '@/config/pageMetadata';

export function usePageMetadata(pathname: string) {
  useEffect(() => {
    const { title, description, image } = pageMetadata(pathname);
    document.title = title;
    for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[data-share]')) {
      const fields = { title, description, image: new URL(image, document.baseURI).href };
      tag.content = fields[tag.dataset.share as keyof typeof fields];
    }
  }, [pathname]);
}
