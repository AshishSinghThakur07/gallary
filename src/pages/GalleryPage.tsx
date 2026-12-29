import { useSearchParams } from 'react-router-dom';
import { Maximize2 } from 'lucide-react';
import { Container } from '@/components/layout';
import { GalleryLightbox } from '@/components/gallery';
import { PhotoPreview } from '@/components/gallery/PhotoPreview';
import { GALLERY_INTRO, GALLERY_PLATES } from '@/config/gallery';
import './catalogue.css';
import './gallery.css';

const focus: Record<string, string> = {
  'plate-01': '49% 48%', 'plate-02': '46% 56%', 'plate-03': '54% 59%',
  'plate-04': '50% 41%', 'plate-05': '46% 57%', 'plate-06': '50% 63%',
};

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const filter = GALLERY_INTRO.filters.find(item => item.id === params.get('filter'))?.id ?? 'all';
  const photos = GALLERY_PLATES.filter(item => filter === 'all' || item.category === filter);
  const selected = photos.findIndex(item => item.id === params.get('image'));

  function change(key: 'filter' | 'image', value?: string) {
    const next = new URLSearchParams(params);
    if (key === 'filter') next.delete('image');
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  return (
    <Container className="py-8 md:py-12">
      <div className="catalogue">
        <span className="type-label text-red">{GALLERY_INTRO.chapterIndex} / {GALLERY_INTRO.chapterLabel}</span>
        <h1 className="catalogue-title my-4">Photo <em className="type-editorial-italic text-red font-normal">gallery.</em></h1>
        <div role="group" aria-label="Filter photos" className="flex flex-wrap items-center gap-2 pb-6">
          {GALLERY_INTRO.filters.map(item => (
            <button type="button" key={item.id} aria-pressed={filter === item.id}
              onClick={() => change('filter', item.id)}>{item.label}</button>
          ))}
          <span role="status" className="text-sm ml-auto">{photos.length} photos</span>
        </div>
      </div>
      <div className="gallery-wall" data-filter={filter}>
        {photos.map((photo, i) => (
          <button key={photo.id} type="button" className="gallery-plate group" data-shape={photo.aspect}
            onClick={() => change('image', photo.id)} aria-label={'Open image ' + (i + 1) + ' · ' + photo.title}>
            <span className="gallery-crop">
              <PhotoPreview src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
                loading={i < 2 ? 'eager' : 'lazy'} style={{ objectPosition: focus[photo.id] }}
                sizes="(max-width: 639px) 94vw, (max-width: 1023px) 48vw, 42vw"
                className="size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105" />
              <Maximize2 className="absolute bottom-3 right-3 bg-navy text-ivory p-2" size={34} aria-hidden />
            </span>
            <span className="flex items-baseline gap-3 pt-3"><span className="type-label text-red">{photo.index}</span>
              <span className="font-display text-lg font-semibold">{photo.title}</span></span>
          </button>
        ))}
      </div>
      <GalleryLightbox plates={photos} activeIndex={selected < 0 ? null : selected}
        onClose={() => change('image')} onNavigate={i => change('image', photos[i].id)} />
    </Container>
  );
}
