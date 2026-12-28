import { EVENT } from '@/config/event';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import {
  CircularOutline,
  Container,
  ExhibitionStamp,
  OrangeAsterisk,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  PrimaryButton,
} from '@/components';
import { EditorialImage } from '@/components/internal-exhibition/EditorialImage';
import { GALLERY_PLATES } from '@/config/gallery';
import { GalleryLightbox } from './GalleryLightbox';

/**
 * Section 07 (`#gallery`) — Moments, Memories & Invitation.
 * Single final homepage section uniting:
 *   1. Deep Navy photographic paper collage (preserving GalleryLightbox)
 *   2. Perforated Signature Orange admission-ticket closing invitation
 *      transitioning cleanly into the Grand Deep Navy Footer.
 */
export function GalleryPreviewSection() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const previewPlates = GALLERY_PLATES.slice(0, 4);

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="gallery"
      data-surface="navy"
      aria-labelledby="gallery-preview-heading"
      className="relative w-full bg-navy text-ivory overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S06 -> S07 Natural Torn Paper Edge */}
      <PaperEdge
        variant="torn"
        fill="var(--palette-navy)"
        backFill="var(--palette-ivory)"
        position="top"
      />
      <PaperTexture tone="dark" />

      {/* PART A — PHOTOGRAPHIC PAPER COLLAGE (Deep Navy) */}
      <div className="relative z-[1]" style={{ paddingBlock: 'var(--section-space)' }}>
        <Container>
          <div className="flex flex-col gap-5 pb-6 sm:pb-7 border-b border-ivory/15">
            <div className="flex flex-col gap-3 min-w-0">
              <span className="font-sans font-semibold uppercase text-[0.6875rem] sm:text-[0.75rem] tracking-[0.12em] text-orange">
                EXHIBITION GALLERY
              </span>
              <h2
                id="gallery-preview-heading"
                className="m-0 type-section-arch normal-case not-italic text-ivory"
              >
                Exhibition Gallery
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="m-0 font-sans text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-ivory/78 max-w-[60ch]">
                Discover memorable moments, technical demonstrations and student achievements.
              </p>
              <div className="shrink-0">
                <PrimaryButton to="/gallery">View Full Gallery</PrimaryButton>
              </div>
            </div>
          </div>

          {/* Asymmetric Dimensional Gallery Wall of Framed Photographic Prints */}
          <div
            className="pt-10 md:pt-14 editorial-grid gap-y-8 items-start"
            style={{ perspective: '1400px' }}
          >
            <div className="col-span-4 md:col-span-5 lg:col-span-7">
              <button
                type="button"
                onClick={() => setLightboxIdx(1)}
                className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer transition-transform duration-300 ease-[var(--ease-editorial)] hover:-translate-y-1 hover:[transform:translateY(-4px)_rotateY(-1deg)]"
                aria-label={`Open full view: ${previewPlates[1].title}`}
              >
                <PaperFrame tone="ivory" layered>
                  <EditorialImage
                    src={previewPlates[1].src}
                    alt={previewPlates[1].alt}
                    width={previewPlates[1].width}
                    height={previewPlates[1].height}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="flex items-baseline justify-between gap-4 pt-3 mt-2 border-t border-ivory-rule text-navy">
                    <span className="type-label text-red">PLATE 02 — {previewPlates[1].title}</span>
                    <span className="type-label text-slate-ink">Inspect</span>
                  </div>
                </PaperFrame>
              </button>
            </div>

            <div className="col-span-4 md:col-span-3 lg:col-span-5">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer transition-transform duration-300 ease-[var(--ease-editorial)] hover:-translate-y-1 hover:[transform:translateY(-4px)_rotateY(1deg)]"
                aria-label={`Open full view: ${previewPlates[0].title}`}
              >
                <PaperFrame tone="ivory" foldedCorner layered>
                  <EditorialImage
                    src={previewPlates[0].src}
                    alt={previewPlates[0].alt}
                    width={previewPlates[0].width}
                    height={previewPlates[0].height}
                    aspectClass="aspect-[4/5]"
                    objectPosition="50% 28%"
                  />
                  <div className="flex items-baseline justify-between gap-4 pt-3 mt-2 border-t border-ivory-rule text-navy">
                    <span className="type-label text-red">PLATE 01 — {previewPlates[0].title}</span>
                    <span className="type-label text-slate-ink">Inspect</span>
                  </div>
                </PaperFrame>
              </button>
            </div>

            {previewPlates.slice(2).map((plate, offset) => {
              const idx = offset + 2;
              return (
                <div key={plate.id} className="col-span-4 md:col-span-4 lg:col-span-6">
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group block w-full text-left p-0 bg-transparent border-0 cursor-pointer transition-transform duration-300 ease-[var(--ease-editorial)] hover:-translate-y-1 hover:[transform:translateY(-4px)_rotateX(1deg)]"
                    aria-label={`Open full view: ${plate.title}`}
                  >
                    <PaperFrame tone="ivory" layered>
                      <EditorialImage
                        src={plate.src}
                        alt={plate.alt}
                        width={plate.width}
                        height={plate.height}
                        aspectClass="aspect-[16/10]"
                      />
                      <div className="flex items-baseline justify-between gap-4 pt-3 mt-2 border-t border-ivory-rule text-navy">
                        <span className="type-label text-red">
                          PLATE {plate.index} — {plate.title}
                        </span>
                        <span className="type-label text-slate-ink">Inspect</span>
                      </div>
                    </PaperFrame>
                  </button>
                </div>
              );
            })}
          </div>
        </Container>
      </div>

      {/* PART B — SIGNATURE ORANGE EXHIBITION ADMISSION TICKET (merged inside S07 #gallery) */}
      <div data-surface="orange" className="relative bg-orange text-navy">
        <PaperEdge
          variant="perforated"
          fill="var(--palette-orange)"
          backFill="var(--palette-navy)"
          position="top"
        />
        <PaperTexture tone="accent" />

        <Container className="relative z-[1] py-14 md:py-20 lg:py-24">
          <div className="border-2 border-navy/25 p-6 sm:p-10 md:p-12 lg:p-14">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-5 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <ExhibitionStamp
                    label="RRGI Exhibition 2026"
                    sublabel={EVENT.admission}
                    tone="dark"
                  />
                  <span className="type-label text-navy/80">
                    Dates · {EVENT.date} · {EVENT.venue}
                  </span>
                </div>

                <h3 className="m-0 type-section-arch text-navy">
                  <span className="block">Come Curious.</span>
                  <span className="block type-editorial-italic font-normal tracking-[-0.02em] leading-[1.02]">
                    Leave Inspired.
                  </span>
                </h3>
              </div>

              <div className="editorial-grid items-end gap-y-8 pt-2">
                <div className="col-span-4 md:col-span-8 lg:col-span-7">
                  <p className="font-sans text-[1rem] md:text-[1.125rem] text-navy/90 leading-relaxed max-w-xl m-0">
                    Live experiments, working prototypes, bold studio art, and the
                    student collectives behind it all — together across seven
                    engineering disciplines at the {EVENT.venue}.
                  </p>
                </div>

                <div className="col-span-4 md:col-span-8 lg:col-span-5 flex flex-col lg:items-end justify-between gap-6">
                  <div
                    aria-hidden="true"
                    className="hidden lg:inline-flex items-center justify-center relative"
                  >
                    <CircularOutline size={88} color="rgba(16, 27, 53, 0.25)" strokeWidth={1.5} />
                    <OrangeAsterisk size={32} color="#101B35" strokeWidth={2.5} className="absolute" />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <Link
                      to="/visit"
                      className="group inline-flex items-center justify-center gap-3 min-h-[52px] px-6 py-3 rounded-none bg-navy text-ivory border border-navy hover:bg-ivory hover:text-navy transition-colors font-sans font-semibold text-[0.9375rem] no-underline"
                    >
                      <span>Plan Your Visit</span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                    <Link
                      to="/#exhibition"
                      className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-none bg-transparent text-navy border border-navy hover:bg-navy hover:text-ivory transition-colors font-sans font-semibold text-[0.9375rem] no-underline"
                    >
                      <span>Explore Exhibition</span>
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={handleBackToTop}
                    className="inline-flex items-center gap-2 text-navy/85 hover:text-navy type-label bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <span>Back to Top</span>
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <GalleryLightbox
        plates={previewPlates}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </section>
  );
}
