import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarPlus, Maximize2 } from 'lucide-react';
import { Container, OrangeAsterisk, PaperEdge, PaperTexture } from '@/components';
import { CHAPTER, EVENT } from '@/config/event';
import { GALLERY_PLATES } from '@/config/gallery';
import { GalleryLightbox } from './GalleryLightbox';
import { PhotoPreview } from './PhotoPreview';

const BENTO_ORDER = [
  { id: 'plate-05', cls: 'sm:col-span-2 lg:col-span-6 lg:row-span-2 aspect-[16/10] lg:aspect-auto', pos: '46% 57%' },
  { id: 'plate-01', cls: 'lg:col-span-3 lg:row-span-2 aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto', pos: '49% 42%' },
  { id: 'plate-02', cls: 'lg:col-span-3 lg:row-span-1 aspect-[16/10] lg:aspect-auto', pos: '46% 52%' },
  { id: 'plate-03', cls: 'lg:col-span-3 lg:row-span-1 aspect-[16/10] lg:aspect-auto', pos: '54% 58%' },
  { id: 'plate-06', cls: 'sm:col-span-2 lg:col-span-7 lg:row-span-1 aspect-[16/9] lg:aspect-auto', pos: '50% 60%' },
  { id: 'plate-04', cls: 'sm:col-span-2 lg:col-span-5 lg:row-span-1 aspect-[16/10] lg:aspect-auto', pos: '50% 42%' },
] as const;

const moments = BENTO_ORDER.flatMap((slot) => {
  const plate = GALLERY_PLATES.find((p) => p.id === slot.id);
  return plate ? [{ ...plate, bentoCls: slot.cls, objectPos: slot.pos }] : [];
});

function calendarLink(day: string) {
  const date = day.replaceAll('-', '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const contents = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RRGI//TECHEXPO//EN',
    'BEGIN:VEVENT', 'UID:rrgi-techexpo-' + date + '@rrgi', 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + date, 'SUMMARY:' + EVENT.name,
    'LOCATION:' + EVENT.venue, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents);
}

/**
 * Section 06 (`#gallery`) — Architectural 12-column Bento Grid gallery preview
 * paired with the perforated Signature Orange visitor invitation card.
 */
export function GalleryPreviewSection() {
  const [current, setCurrent] = useState<number | null>(null);

  return (
    <section
      id="gallery"
      data-surface="navy"
      aria-labelledby="gallery-heading"
      className="relative scroll-mt-20 bg-navy text-ivory"
    >
      <Container className="py-10 sm:py-16">
        <span className="type-label text-orange">{CHAPTER.gallery} / Gallery</span>
        <div className="flex flex-wrap gap-3 items-end justify-between my-6">
          <h2 id="gallery-heading" className="type-directory">
            Inside the <em className="type-editorial-italic font-normal">exhibition.</em>
          </h2>
          <Link
            to="/gallery"
            className="inline-flex min-h-11 items-center gap-2 text-ivory underline-offset-4 hover:text-orange"
          >
            View full gallery <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>

        {/* 12-column zero-gap-orphan Bento Grid (6 plates) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[216px] gap-3 sm:gap-4">
          {moments.map((plate, index) => (
            <button
              key={plate.id}
              type="button"
              aria-label={'Open full view: ' + plate.title}
              onClick={() => setCurrent(index)}
              className={`group relative overflow-hidden border border-ivory/15 bg-[#0D1629] text-left cursor-pointer min-w-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 ${plate.bentoCls}`}
            >
              <PhotoPreview
                src={plate.src}
                width={plate.width}
                height={plate.height}
                alt={plate.alt}
                loading={index < 2 ? 'eager' : 'lazy'}
                style={{ objectPosition: plate.objectPos }}
                sizes={
                  index === 0
                    ? '(min-width: 1024px) 48vw, 95vw'
                    : index === 4
                      ? '(min-width: 1024px) 56vw, 95vw'
                      : '(min-width: 1024px) 24vw, 48vw'
                }
                className="absolute inset-0 size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
              />

              {/* Subtle dark gradient scrim for crisp caption legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1120]/88 via-[#0A1120]/20 to-transparent"
              />

              {/* Top-left index & category stamp */}
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2 py-1 bg-[#0A1120]/75 border border-ivory/18 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ivory">
                <span className="text-orange">{plate.index}</span>
                <span>{plate.categoryLabel}</span>
              </span>

              {/* Expand affordance */}
              <span
                aria-hidden="true"
                className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 bg-[#0A1120]/75 border border-ivory/18 text-ivory transition-colors group-hover:bg-orange group-hover:text-navy group-hover:border-orange"
              >
                <Maximize2 size={14} />
              </span>

              {/* Bottom caption overlay */}
              <span className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 block">
                <strong className="block font-display text-base sm:text-lg leading-tight text-ivory group-hover:text-orange transition-colors">
                  {plate.title}
                </strong>
                <span className="block mt-1 text-xs sm:text-sm text-ivory/82 line-clamp-2">
                  {plate.caption}
                </span>
              </span>
            </button>
          ))}
        </div>
      </Container>

      <div data-surface="ivory" className="relative bg-ivory text-navy">
        <PaperEdge variant="perforated" fill="var(--palette-ivory)" backFill="var(--palette-navy)" position="top" />
        <PaperTexture tone="light" />
        <Container className="relative z-[1] py-7 sm:py-9">
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white border border-navy/15 border-l-4 border-l-orange px-6 py-6 sm:px-8 sm:py-7 shadow-[0_6px_22px_rgba(16,27,53,0.05)]">
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-ink">
                <OrangeAsterisk size={12} strokeWidth={2.6} />
                <span className="text-navy">{EVENT.name}</span>
                <span aria-hidden="true" className="text-navy/30">·</span>
                <span>Day 2 · {EVENT.admission}</span>
              </div>

              <h3 className="m-0 font-display font-bold tracking-[-0.03em] leading-[1.08] text-[clamp(1.65rem,1.25rem+1.4vw,2.35rem)] text-navy">
                Come curious.{' '}
                <em className="type-editorial-italic font-normal text-red">Leave inspired.</em>
              </h3>

              <p className="m-0 text-[0.875rem] text-slate-ink">
                {EVENT.venue} · Dates: {EVENT.date}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/#exhibition"
                className="inline-flex items-center min-h-[44px] px-3 text-[0.875rem] font-semibold text-navy no-underline border-b border-navy/30 hover:border-orange hover:text-red transition-colors"
              >
                Explore Exhibition
              </Link>
              {EVENT.campusDay && (
                <a
                  href={calendarLink(EVENT.campusDay)}
                  download="RRGI-TECHEXPO.ics"
                  className="inline-flex items-center min-h-[44px] px-3.5 gap-1.5 border border-navy/20 bg-ivory text-navy hover:border-navy text-[0.875rem] font-semibold no-underline transition-colors"
                >
                  <CalendarPlus size={15} aria-hidden="true" />
                  <span>Add to calendar</span>
                </a>
              )}
              <Link
                to="/visit"
                className="group inline-flex items-center justify-center min-h-[44px] px-5 gap-2 font-semibold text-[0.875rem] bg-orange text-navy hover:bg-[#E67700] no-underline transition-colors"
              >
                <span>Plan Your Visit</span>
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>
        </Container>
      </div>

      <GalleryLightbox
        plates={moments}
        activeIndex={current}
        onClose={() => setCurrent(null)}
        onNavigate={setCurrent}
      />
    </section>
  );
}
