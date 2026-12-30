import { useSearchParams } from 'react-router-dom';
import { Container } from '@/components/layout';
import { GalleryLightbox } from '@/components/gallery';
import { PhotoGrid } from '@/components/gallery/PhotoGrid';
import { GALLERY_FILTERS, GALLERY_PLATES } from '@/config/gallery';
import './catalogue.css';

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const filter = GALLERY_FILTERS.find((item) => item.id === params.get('filter'))?.id ?? 'all';
  const photos = GALLERY_PLATES.filter((item) => filter === 'all' || item.category === filter);
  const selected = photos.findIndex((item) => item.id === params.get('image'));

  function change(key: 'filter' | 'image', value?: string) {
    const next = new URLSearchParams(params);
    if (key === 'filter') next.delete('image');
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  return (
    <Container className="py-8 md:py-12">
      <h1 className="catalogue-title mb-5">Gallery</h1>
      <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-x-5 mb-5 max-sm:justify-center">
        {GALLERY_FILTERS.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={filter === item.id}
            className="min-w-11 min-h-11 text-sm font-semibold cursor-pointer border-b-2 border-transparent aria-pressed:border-orange hover:text-red"
            onClick={() => change('filter', item.id)}
          >
            {item.label}
          </button>
        ))}
        <p role="status" className="sr-only">{photos.length} photos</p>
      </div>
      <PhotoGrid photos={photos} onOpen={(i) => change('image', photos[i].id)} />

      <GalleryLightbox
        plates={photos}
        activeIndex={selected < 0 ? null : selected}
        onClose={() => change('image')}
        onNavigate={(i) => change('image', photos[i].id)}
      />
    </Container>
  );
}
