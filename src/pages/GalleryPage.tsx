import { useSearchParams } from 'react-router-dom';
import { Maximize2 } from 'lucide-react';
import { Container } from '@/components/layout';
import { GalleryLightbox } from '@/components/gallery';
import { PhotoPreview } from '@/components/gallery/PhotoPreview';
import { GALLERY_INTRO, GALLERY_PLATES } from '@/config/gallery';
import './catalogue.css';

const focus: Record<string, string> = {
  'plate-01': '49% 42%', 'plate-02': '46% 52%', 'plate-03': '54% 58%',
  'plate-04': '50% 42%', 'plate-05': '46% 57%', 'plate-06': '50% 60%',
};

const BENTO_SPANS: Record<string, string> = {
  'plate-05': 'sm:col-span-2 lg:col-span-6 lg:row-span-2',
  'plate-01': 'lg:col-span-3 lg:row-span-2',
  'plate-02': 'lg:col-span-3 lg:row-span-1',
  'plate-03': 'lg:col-span-3 lg:row-span-1',
  'plate-06': 'sm:col-span-2 lg:col-span-7 lg:row-span-1',
  'plate-04': 'sm:col-span-2 lg:col-span-5 lg:row-span-1',
};

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const filter = GALLERY_INTRO.filters.find((item) => item.id === params.get('filter'))?.id ?? 'all';
  const photos = GALLERY_PLATES.filter((item) => filter === 'all' || item.category === filter);
  const selected = photos.findIndex((item) => item.id === params.get('image'));
  const isBento = filter === 'all';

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
        <span className="type-label text-red">
          {GALLERY_INTRO.chapterIndex} / {GALLERY_INTRO.chapterLabel}
        </span>
        <h1 className="catalogue-title my-4">
          Photo <em className="type-editorial-italic text-red font-normal">gallery.</em>
        </h1>
        <div role="group" aria-label="Filter photos" className="flex flex-wrap items-center gap-2 pb-6">
          {GALLERY_INTRO.filters.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => change('filter', item.id)}
            >
              {item.label}
            </button>
          ))}
          <span role="status" className="text-sm ml-auto">
            {photos.length} photos
          </span>
        </div>
      </div>

      {/* Bento Grid on All Plates, clean 2-col grid when filtered */}
      <div
        className={
          isBento
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[230px] gap-4'
            : 'grid grid-cols-1 md:grid-cols-2 gap-5'
        }
      >
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => change('image', photo.id)}
            aria-label={'Open image ' + (i + 1) + ' · ' + photo.title}
            className={`group relative overflow-hidden border border-navy/18 bg-navy text-left cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 ${
              isBento ? `${BENTO_SPANS[photo.id] ?? 'lg:col-span-4'} aspect-[16/10] lg:aspect-auto` : 'aspect-[16/10]'
            }`}
          >
            <PhotoPreview
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading={i < 2 ? 'eager' : 'lazy'}
              style={{ objectPosition: focus[photo.id] }}
              sizes="(max-width: 639px) 94vw, (max-width: 1023px) 48vw, 44vw"
              className="absolute inset-0 size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1120]/86 via-[#0A1120]/15 to-transparent"
            />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2 py-1 bg-[#0A1120]/75 border border-ivory/18 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory">
              <span className="text-orange">{photo.index}</span>
              <span>{photo.categoryLabel}</span>
            </span>
            <span
              aria-hidden="true"
              className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 bg-[#0A1120]/75 border border-ivory/18 text-ivory transition-colors group-hover:bg-orange group-hover:text-navy group-hover:border-orange"
            >
              <Maximize2 size={14} />
            </span>
            <span className="absolute inset-x-0 bottom-0 p-4 block">
              <strong className="block font-display text-lg font-semibold leading-tight text-ivory group-hover:text-orange transition-colors">
                {photo.title}
              </strong>
              <span className="block mt-1 text-sm text-ivory/82">{photo.caption}</span>
            </span>
          </button>
        ))}
      </div>

      <GalleryLightbox
        plates={photos}
        activeIndex={selected < 0 ? null : selected}
        onClose={() => change('image')}
        onNavigate={(i) => change('image', photos[i].id)}
      />
    </Container>
  );
}
