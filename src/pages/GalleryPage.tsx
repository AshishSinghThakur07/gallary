import { CHAPTER } from '@/config/event';
import { useState } from 'react';
import { Container, PageHeading, Section } from '@/components';
import { GalleryLightbox } from '@/components/gallery';
import {
  GALLERY_INTRO,
  GALLERY_PLATES,
  type GalleryFilterId,
} from '@/config/gallery';
import { cn } from '@/lib/cn';

/**
 * Dedicated Gallery Page (Prompt 15) featuring masonry-inspired varied spans,
 * category filter tabs, and accessible fullscreen lightbox viewer.
 */
export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilterId>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visiblePlates =
    filter === 'all'
      ? GALLERY_PLATES
      : GALLERY_PLATES.filter((p) => p.category === filter);

  return (
    <div>
      <Section surface="ivory" spacing="directory" paperTexture bordered>
        <Container>
          <PageHeading
            variant="directory"
            chapter={CHAPTER.gallery}
            eyebrow="Photography Archive"
            title={
              <>
                Moments That{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Inspire.
                </span>
              </>
            }
            subtitle={GALLERY_INTRO.description}
            meta={
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="sr-only">Archive Plates</span>
                <span className="font-display font-bold type-tabular text-[2rem] leading-none text-navy">
                  {String(visiblePlates.length).padStart(2, '0')}
                </span>
                <span className="type-action text-slate-ink">curated plates</span>
              </div>
            }
          />

          <div
            role="group"
            aria-label="Filter gallery plates"
            className="flex flex-wrap gap-2 pt-5"
          >
            {GALLERY_INTRO.filters.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(item.id);
                    setLightboxIdx(null);
                  }}
                  className={cn(
                    'min-h-11 px-3.5 py-2 type-action border rounded-none transition-colors cursor-pointer',
                    active
                      ? 'bg-orange text-navy border-orange'
                      : 'bg-transparent text-navy border-navy/25 hover:border-navy',
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section surface="white" spacing="directory">
        <Container>
          <div className="editorial-grid gap-y-10 items-start">
            {visiblePlates.map((plate, idx) => {
              const spanClass =
                plate.aspect === 'wide'
                  ? 'col-span-4 md:col-span-8 lg:col-span-8'
                  : plate.aspect === 'portrait'
                    ? 'col-span-4 md:col-span-4 lg:col-span-4'
                    : 'col-span-4 md:col-span-4 lg:col-span-6';
              const aspectClass =
                plate.aspect === 'portrait'
                  ? 'aspect-[4/5]'
                  : plate.aspect === 'wide'
                    ? 'aspect-[16/9]'
                    : 'aspect-[16/10]';
              return (
                <div key={plate.id} className={spanClass}>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer"
                    aria-label={`Open full view: ${plate.title}`}
                  >
                    <div
                      className={cn(
                        'relative w-full overflow-hidden border border-navy/15 bg-ivory-subtle',
                        aspectClass,
                      )}
                    >
                      <img
                        src={plate.src}
                        alt={plate.alt}
                        width={plate.width}
                        height={plate.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pt-3 mt-3 border-t border-ivory-rule">
                      <div className="flex items-baseline gap-3">
                        <span className="type-label type-tabular text-red">{plate.index}</span>
                        <span className="font-display font-semibold text-navy text-[1.0625rem]">
                          {plate.title}
                        </span>
                      </div>
                      <span className="type-label text-slate-ink">{plate.categoryLabel}</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      <GalleryLightbox
        plates={visiblePlates}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </div>
  );
}
