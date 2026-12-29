import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, CalendarPlus, Maximize2 } from 'lucide-react';
import { Container, OrangeAsterisk, PaperEdge, PaperTexture } from '@/components';
import { CHAPTER, EVENT } from '@/config/event';
import { GALLERY_PLATES } from '@/config/gallery';
import { PhotoPreview } from './PhotoPreview';
import { GalleryLightbox } from './GalleryLightbox';

const sequence = ['plate-05', 'plate-01', 'plate-02', 'plate-04'];
const moments = sequence.flatMap(id => GALLERY_PLATES.filter(plate => plate.id === id));

function calendarLink(day: string) {
  const date = day.replaceAll('-', '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const contents = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RRGI//Exhibition//EN',
    'BEGIN:VEVENT', 'UID:rrgi-exhibition-' + date + '@rrgi', 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + date, 'SUMMARY:' + EVENT.name,
    'LOCATION:' + EVENT.venue, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents);
}

export function GalleryPreviewSection() {
  const [current, setCurrent] = useState<number | null>(null);
  return (
    <section id="gallery" data-surface="navy" aria-labelledby="gallery-heading"
      className="relative scroll-mt-20 bg-navy text-ivory">
      <Container className="py-10 sm:py-16">
        <span className="type-label text-orange">{CHAPTER.gallery} / Gallery</span>
        <div className="flex flex-wrap gap-3 items-end justify-between my-6">
          <h2 id="gallery-heading" className="type-directory">Inside the <em className="type-editorial-italic font-normal">exhibition.</em></h2>
          <Link to="/gallery" className="inline-flex min-h-11 items-center gap-2 text-ivory underline-offset-4 hover:text-orange">
            View full gallery <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-[1.8fr_1fr] md:grid-rows-3 md:gap-6">
          {moments.map((plate, index) => (
            <button key={plate.id} type="button" aria-label={'Open full view: ' + plate.title} onClick={() => setCurrent(index)}
              className={'group text-left cursor-pointer min-w-0 ' + (index === 0
                ? 'flex flex-col gap-3 md:row-span-3'
                : 'grid grid-cols-[36%_1fr] items-center gap-4 border-t border-ivory/25 pt-4')}>
              <span className={'relative block overflow-hidden w-full ' + (index === 0 ? 'aspect-[16/10] md:flex-1' : 'aspect-[4/3]')}>
                <PhotoPreview sizes={index === 0 ? '(min-width: 768px) 58vw, 95vw' : '(min-width: 768px) 14vw, 34vw'}
                  className="absolute inset-0 size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
                  src={plate.src} width={plate.width} height={plate.height} alt={plate.alt} loading="lazy" />
                {!index && <Maximize2 aria-hidden className="absolute bottom-3 right-3 bg-navy text-ivory p-3 size-11" />}
              </span>
              <span className="block">
                <strong className="block font-display text-lg leading-tight group-hover:text-orange">{plate.title}</strong>
                <span className="block mt-1 text-sm text-ivory/80">{plate.caption}</span>
              </span>
            </button>
          ))}
        </div>
      </Container>
      <div data-surface="orange" className="relative bg-orange text-navy">
        <PaperEdge variant="perforated" fill="var(--palette-orange)" backFill="var(--palette-navy)" position="top" />
        <PaperTexture tone="accent" />
        <Container className="relative py-12 sm:py-16">
          <div className="grid md:grid-cols-[1.4fr_1fr] border-2 border-navy">
            <div className="p-5 sm:p-9 flex flex-col items-start justify-center">
              <div className="type-label mb-6 flex gap-3 items-center">
                <OrangeAsterisk size={18} color="#101b35" />{EVENT.name}
              </div>
              <h3 className="type-directory">Come curious.<br /><em className="type-editorial-italic font-normal">Leave inspired.</em></h3>
              <p className="mt-5 text-sm">An invitation to explore. Check visitor information for entry requirements.</p>
            </div>
            <div className="p-5 sm:p-9 border-t-2 md:border-t-0 md:border-l-2 border-dashed border-navy/70 flex flex-col gap-3 justify-center">
              <span className="type-label">Day 2 · {EVENT.admission}</span>
              <strong className="font-display text-xl">{EVENT.venue}</strong>
              <span>Dates · {EVENT.date}</span>
              <Link to="/visit" className="inline-flex items-center justify-center min-h-12 px-3 gap-3 font-semibold bg-navy text-ivory hover:bg-ivory hover:text-navy no-underline">
                Plan Your Visit <ArrowUpRight size={17} aria-hidden />
              </Link>
              {EVENT.campusDay && (
                <a href={calendarLink(EVENT.campusDay)} download="RRGI-Exhibition.ics" className="inline-flex min-h-11 gap-2 items-center text-navy">
                  <CalendarPlus size={16} aria-hidden /> Add to calendar
                </a>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 justify-between">
            <Link to="/#exhibition" className="inline-flex min-h-11 items-center text-navy underline-offset-4">Explore exhibition</Link>
            <Link to="/#home" className="inline-flex min-h-11 gap-2 items-center text-navy underline-offset-4">Back to top <ArrowUp size={16} aria-hidden /></Link>
          </div>
        </Container>
      </div>
      <GalleryLightbox plates={moments} activeIndex={current} onClose={() => setCurrent(null)} onNavigate={setCurrent} />
    </section>
  );
}
