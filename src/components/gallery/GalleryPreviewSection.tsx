import { useState } from 'react';
import { Container, EditorialLabel, PrimaryButton } from '@/components';
import { GALLERY_INTRO, GALLERY_PLATES } from '@/config/gallery';
import { GalleryLightbox } from './GalleryLightbox';

/**
 * Dark Navy Homepage Gallery Preview collage (Prompt 15).
 * Asymmetric 4-plate composition with fullscreen lightbox access and
 * View Full Gallery CTA.
 */
export function GalleryPreviewSection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const previewPlates = GALLERY_PLATES.slice(0, 4);

  return (
    <section
      id="gallery-preview"
      data-surface="navy"
      aria-labelledby="gallery-preview-heading"
      className="w-full bg-navy text-ivory surface-paper overflow-x-clip border-t-2 border-orange"
      style={{ paddingBlock: 'var(--section-space)' }}
    >
      <Container>
        <div className="editorial-grid items-end gap-y-6 pb-10 md:pb-14 border-b border-ivory/15">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5">
            <EditorialLabel variant="asterisk" tone="light">
              {GALLERY_INTRO.chapterIndex} / {GALLERY_INTRO.chapterLabel}
            </EditorialLabel>
            <h2
              id="gallery-preview-heading"
              className="m-0 font-display font-semibold text-ivory leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.5vw,5.75rem)]"
            >
              {GALLERY_INTRO.heading.line1}{' '}
              <span className="type-editorial-italic font-normal text-orange tracking-[-0.02em]">
                {GALLERY_INTRO.heading.line2Emphasis}
              </span>
            </h2>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-5 lg:items-end lg:text-right">
            <p className="type-body text-ivory/78 max-w-sm lg:ml-auto">
              {GALLERY_INTRO.description}
            </p>
            <PrimaryButton to="/gallery">View Full Gallery</PrimaryButton>
          </div>
        </div>

        {/* Asymmetric 4-plate collage */}
        <div className="pt-10 md:pt-14 editorial-grid gap-y-8 items-start">
          {/* Dominant Plate */}
          <div className="col-span-4 md:col-span-5 lg:col-span-7">
            <button
              type="button"
              onClick={() => setLightboxIdx(1)}
              className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer"
              aria-label={`Open full view: ${previewPlates[1].title}`}
            >
              <div className="relative w-full aspect-[16/10] overflow-hidden border border-ivory/20 bg-navy-elevated">
                <img
                  src={previewPlates[1].src}
                  alt={previewPlates[1].alt}
                  width={previewPlates[1].width}
                  height={previewPlates[1].height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-3 border-t border-ivory/15 mt-3">
                <span className="type-label text-orange">PLATE 02 — {previewPlates[1].title}</span>
                <span className="type-label text-ivory/60">Inspect</span>
              </div>
            </button>
          </div>

          {/* Supporting Portrait Plate */}
          <div className="col-span-4 md:col-span-3 lg:col-span-5">
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer"
              aria-label={`Open full view: ${previewPlates[0].title}`}
            >
              <div className="relative w-full aspect-[4/5] overflow-hidden border border-ivory/20 bg-navy-elevated">
                <img
                  src={previewPlates[0].src}
                  alt={previewPlates[0].alt}
                  width={previewPlates[0].width}
                  height={previewPlates[0].height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_28%] transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-3 border-t border-ivory/15 mt-3">
                <span className="type-label text-orange">PLATE 01 — {previewPlates[0].title}</span>
                <span className="type-label text-ivory/60">Inspect</span>
              </div>
            </button>
          </div>

          {/* Lower Duo */}
          {previewPlates.slice(2).map((plate, offset) => {
            const idx = offset + 2;
            return (
              <div key={plate.id} className="col-span-4 md:col-span-4 lg:col-span-6">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer"
                  aria-label={`Open full view: ${plate.title}`}
                >
                  <div className="relative w-full aspect-[16/10] overflow-hidden border border-ivory/20 bg-navy-elevated">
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
                  <div className="flex items-baseline justify-between gap-4 pt-3 border-t border-ivory/15 mt-3">
                    <span className="type-label text-orange">
                      PLATE {plate.index} — {plate.title}
                    </span>
                    <span className="type-label text-ivory/60">Inspect</span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </Container>

      <GalleryLightbox
        plates={previewPlates}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </section>
  );
}
