import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { GalleryLightbox } from '@/components/gallery';
import { PhotoGrid } from '@/components/gallery/PhotoGrid';
import { PartnerEnquiryDialog } from '@/components/sponsors';
import {
  getVerifiedInauguralPhotos,
  getVerifiedInauguralStats,
  INAUGURAL_CONTRIBUTIONS,
  INAUGURAL_HERO_MEDIA as hero,
  INAUGURAL_HIGHLIGHTS,
  INAUGURAL_LEADERSHIP_NOTE as note,
} from '@/config/inauguralImpact';
import { GALLERY_FILTERS } from '@/config/gallery';
import './catalogue.css';

export function InauguralImpactPage() {
  const [filter, setFilter] = useState('all');
  const [current, setCurrent] = useState<number | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const stats = getVerifiedInauguralStats();
  const highlights = INAUGURAL_HIGHLIGHTS.filter(item => item.verified);
  const archive = getVerifiedInauguralPhotos();
  const photos = archive.filter(item => filter === 'all' || item.category === filter);

  return (
    <Container className="py-[var(--section-space)] space-y-12">
      <header id="the-beginning" className="flex flex-col items-center text-center gap-4">
        <h1 className="catalogue-title">
          Inaugural <span className="heading-accent">Edition</span>
        </h1>
        <p className="type-lead max-w-[52ch] mx-auto">
          RRGI and HACKLANCE started TechExpo so students could demonstrate working prototypes
          to classmates, faculty and visitors across seven engineering disciplines.
        </p>
      </header>
      {hero && <img src={hero.src} width={hero.width} height={hero.height} alt={hero.alt} className="w-full rounded-[var(--radius-md)] md:rounded-[var(--radius-lg)]" />}
      {stats.length > 0 && (
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(stat => (
            <div key={stat.id}>
              <dt>{stat.label}</dt>
              <dd className="type-subsection">{stat.value}{stat.suffix}</dd>
            </div>
          ))}
        </dl>
      )}
      {highlights.length > 0 && (
        <section>
          <h2 className="type-section-arch mb-6">
            Key <span className="heading-accent">Highlights</span>
          </h2>
          {highlights.map(item => (
            <details key={item.id} className="border-t border-navy/20">
              <summary className="cursor-pointer py-4 font-semibold">{item.title}</summary>
              {item.date && <p className="text-slate-ink">{item.date}</p>}
              <p className="pb-4">{item.summary}</p>
              {item.image && <img src={item.image.src} alt={item.image.alt} loading="lazy"
                width={item.image.width} height={item.image.height} className="rounded-[var(--radius-md)]" />}
            </details>
          ))}
        </section>
      )}
      <section>
        <h2 className="type-section-arch mb-6">
          Core <span className="heading-accent">Contributions</span>
        </h2>
        <dl className="border-b border-navy/20">
          {INAUGURAL_CONTRIBUTIONS.map(item => (
            <div key={item.id} className="grid gap-1 md:grid-cols-[2fr_3fr] py-4 border-t border-navy/20">
              <dt className="font-display font-bold">{item.title}</dt>
              <dd className="text-slate-ink">{item.description}</dd>
            </div>
          ))}
        </dl>
      </section>
      {note?.verified && (
        <figure>
          <blockquote className="type-subsection">{note.quote}</blockquote>
          <figcaption className="mt-4">{note.name} · {note.designation}, {note.institution}</figcaption>
        </figure>
      )}
      {archive.length > 0 && (
        <section>
          <h2 className="type-section-arch">
            Photo <span className="heading-accent">Archive</span>
          </h2>
          <div className="catalogue flex flex-wrap justify-center gap-2 my-5">
            {GALLERY_FILTERS.filter(item => item.id === 'all' || archive.some(p => p.category === item.id))
              .map(item => (
                <button key={item.id} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
                  {item.label}
                </button>
              ))}
          </div>
          <PhotoGrid photos={photos} onOpen={setCurrent} />
          <GalleryLightbox plates={photos} activeIndex={current}
            onClose={() => setCurrent(null)} onNavigate={setCurrent} />
        </section>
      )}
      <div className="flex flex-wrap justify-between gap-x-5">
        <Link to="/#exhibition" className="section-link">Explore themes <ArrowUpRight size={17} aria-hidden /></Link>
        <Link to="/#team" className="section-link">Team <ArrowUpRight size={17} aria-hidden /></Link>
        <button className="section-link cursor-pointer" onClick={() => setEnquiryOpen(true)}>Become a partner</button>
      </div>
      <PartnerEnquiryDialog open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </Container>
  );
}
