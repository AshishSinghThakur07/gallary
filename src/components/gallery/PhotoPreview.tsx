import type { ComponentProps } from 'react';
import { GALLERY_PLATES } from '@/config/gallery';

type Props = ComponentProps<'img'> & { src: string; alt: string; sizes: string };

// The six catalogue photos have 1/3 and 2/3 resolution JPEG derivatives.
// Future assets fall back to their own source until derivatives are supplied.
const previewFiles = new Set([
  'hero-exhibition', 'manifesto-creativity', 'manifesto-curiosity',
  'category-culture', 'category-technology', 'category-environment',
].map(name => '/images/' + name + '-placeholder.jpg'));

export function PhotoPreview({ src, alt, sizes, ...props }: Props) {
  const plate = GALLERY_PLATES.find(item => item.src === src);
  if (!plate || !previewFiles.has(src)) return <img {...props} src={src} alt={alt} />;
  const base = src.replace('/images/', '/images/thumbs/').replace('.jpg', '');
  const small = base + '-small.jpg';
  const medium = base + '-medium.jpg';
  return (
    <img {...props} decoding="async" src={small} alt={alt} sizes={sizes}
      srcSet={small + ' ' + plate.width / 3 + 'w, ' + medium + ' ' + plate.width * 2 / 3 + 'w, ' + src + ' ' + plate.width + 'w'}
      onError={event => {
        const image = event.currentTarget;
        if (!image.srcset) return props.onError?.(event);
        image.removeAttribute('srcset');
        image.src = src;
      }} />
  );
}
