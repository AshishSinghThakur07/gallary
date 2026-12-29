import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, CheckCircle2, Info, Maximize2 } from 'lucide-react';
import { Container, PaperTexture } from '@/components';
import { GalleryLightbox } from '@/components/gallery';
import { PartnerEnquiryDialog } from '@/components/sponsors';
import {
  getVerifiedInauguralPhotos,
  getVerifiedInauguralStats,
  INAUGURAL_CONTRIBUTIONS,
  INAUGURAL_HERO_MEDIA,
  INAUGURAL_HIGHLIGHTS,
  INAUGURAL_IMPACT_COPY,
  INAUGURAL_LEADERSHIP_NOTE,
  INAUGURAL_STATS,
} from '@/config/inauguralImpact';
import { EVENT } from '@/config/event';

/**
 * Dedicated `/inaugural-impact` archival page ("Inaugural Season — The Beginning of a Legacy").
 * Strictly hides unverified metrics, placeholder photos, and fabricated quotations.
 */
export function InauguralImpactPage() {
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(0);
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const verifiedStats = getVerifiedInauguralStats();
  const verifiedPhotos = getVerifiedInauguralPhotos();
  const filteredPhotos = verifiedPhotos.filter(
    (photo) => galleryFilter === 'all' || photo.category === galleryFilter,
  );
  const activeHighlight = INAUGURAL_HIGHLIGHTS[activeHighlightIndex] ?? INAUGURAL_HIGHLIGHTS[0];
  const progressPct = ((activeHighlightIndex + 1) / INAUGURAL_HIGHLIGHTS.length) * 100;

  return (
    <div className="bg-ivory text-navy overflow-x-clip">
      {/* C01 — Cinematic Editorial Hero */}
      <section
        data-surface="navy"
        aria-labelledby="inaugural-hero-heading"
        className="relative bg-navy text-ivory border-b-4 border-b-orange"
      >
        <PaperTexture tone="dark" />
        <Container className="relative z-[1] py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 flex flex-col gap-5">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.2em] text-orange">
                {INAUGURAL_IMPACT_COPY.hero.eyebrow}
              </span>

              <h1
                id="inaugural-hero-heading"
                className="m-0 font-display font-bold tracking-[-0.04em] leading-[0.98] text-[clamp(2.4rem,1.2rem+4.5vw,5rem)] text-ivory"
              >
                {INAUGURAL_IMPACT_COPY.hero.titleLine1}{' '}
                <em className="type-editorial-italic font-normal text-orange">
                  {INAUGURAL_IMPACT_COPY.hero.titleEmphasis}
                </em>
              </h1>

              <p className="m-0 text-[1.0625rem] sm:text-[1.2rem] text-ivory/82 leading-[1.6] max-w-[54ch]">
                {INAUGURAL_IMPACT_COPY.hero.subtitle}
              </p>

              {/* Timeline-inspired horizontal axis graphic */}
              <div className="mt-2 flex items-center gap-3 max-w-[460px]" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-orange shrink-0" />
                <span className="h-px flex-1 bg-gradient-to-r from-orange via-ivory/40 to-ivory/10" />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ivory/65">
                  {EVENT.name}
                </span>
              </div>

              <a
                href="#the-beginning"
                className="mt-3 inline-flex items-center gap-2 text-[0.8125rem] font-mono uppercase tracking-[0.12em] text-ivory/80 hover:text-orange no-underline w-fit transition-colors"
              >
                <span>{INAUGURAL_IMPACT_COPY.hero.scrollHint}</span>
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </div>

            <div className="lg:col-span-4">
              {INAUGURAL_HERO_MEDIA ? (
                <figure className="m-0 border border-ivory/22 bg-navy-elevated overflow-hidden aspect-[4/3]">
                  <img
                    src={INAUGURAL_HERO_MEDIA.src}
                    alt={INAUGURAL_HERO_MEDIA.alt}
                    width={INAUGURAL_HERO_MEDIA.width}
                    height={INAUGURAL_HERO_MEDIA.height}
                    className="size-full object-cover"
                  />
                  {INAUGURAL_HERO_MEDIA.caption && (
                    <figcaption className="px-3 py-2 text-[0.75rem] text-ivory/78 border-t border-ivory/15">
                      {INAUGURAL_HERO_MEDIA.caption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="border border-ivory/18 bg-navy-elevated/60 p-6 flex flex-col gap-3">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-orange">
                    Permanent Record
                  </span>
                  <p className="m-0 font-display font-semibold text-xl text-ivory leading-snug">
                    Authentic institutional archive for {EVENT.name}.
                  </p>
                  <p className="m-0 text-[0.8125rem] text-ivory/70 leading-relaxed">
                    Statistics, quotations, and event photographs publish here strictly once verified.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* C02 — The Beginning */}
      <section id="the-beginning" className="relative py-14 sm:py-20 border-b border-navy/15">
        <PaperTexture tone="light" />
        <Container className="relative z-[1]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-red">
                {INAUGURAL_IMPACT_COPY.beginning.eyebrow}
              </span>
              <h2 className="m-0 font-display font-bold tracking-[-0.03em] leading-[1.06] text-[clamp(2rem,1.3rem+2.4vw,3.25rem)] text-navy">
                {INAUGURAL_IMPACT_COPY.beginning.heading}
              </h2>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-5">
              {INAUGURAL_IMPACT_COPY.beginning.paragraphs.map((para, i) => (
                <p key={i} className="m-0 text-[1rem] sm:text-[1.0625rem] leading-[1.7] text-slate-ink max-w-[65ch]">
                  {para}
                </p>
              ))}

              <dl className="m-0 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-navy/15">
                {INAUGURAL_IMPACT_COPY.beginning.pillars.map((pillar, idx) => (
                  <div key={pillar.label} className="p-4 bg-white border border-navy/12">
                    <dt className="font-display font-semibold text-[0.95rem] text-navy flex items-baseline gap-2">
                      <span className="font-mono text-[10px] text-orange">0{idx + 1}</span>
                      <span>{pillar.label}</span>
                    </dt>
                    <dd className="m-0 mt-1 text-[0.8125rem] text-slate-ink leading-relaxed">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      {/* C03 — Inaugural Impact Dashboard */}
      <section className="py-14 sm:py-20 bg-ivory-subtle border-b border-navy/15">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-navy/18">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-red">
                {INAUGURAL_IMPACT_COPY.stats.eyebrow}
              </span>
              <h2 className="m-0 mt-1 font-display font-bold tracking-[-0.03em] text-[clamp(1.85rem,1.2rem+2.2vw,3rem)] text-navy">
                {INAUGURAL_IMPACT_COPY.stats.heading}
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">
              Verified data only
            </span>
          </div>

          {verifiedStats.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {verifiedStats.map((stat) => (
                <article
                  key={stat.id}
                  className="bg-white border border-navy/15 p-6 flex flex-col gap-2"
                >
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
                    {stat.label}
                  </span>
                  <strong className="font-display font-bold text-4xl sm:text-5xl text-navy type-tabular leading-none">
                    {stat.value}
                    {stat.suffix ?? ''}
                  </strong>
                  <p className="m-0 text-[0.8125rem] text-slate-ink leading-snug">
                    {stat.detail}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 bg-white border border-navy/16 p-6 sm:p-8 flex flex-col gap-6">
              <div role="status" className="flex items-start gap-3 text-[0.9375rem] text-slate-ink leading-relaxed">
                <Info size={16} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
                <span>{INAUGURAL_IMPACT_COPY.stats.pendingNotice}</span>
              </div>

              <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {INAUGURAL_STATS.map((stat) => (
                  <li key={stat.id} className="p-3.5 border border-navy/12 bg-ivory/60">
                    <span className="block font-display font-semibold text-[0.9rem] text-navy">
                      {stat.label}
                    </span>
                    <span className="block mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-ink">
                      Pending official figure
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </section>

      {/* C04 — Inaugural Highlights Interactive Timeline */}
      <section className="py-14 sm:py-20 bg-white border-b border-navy/15">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-navy/18">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-red">
                {INAUGURAL_IMPACT_COPY.highlights.eyebrow}
              </span>
              <h2 className="m-0 mt-1 font-display font-bold tracking-[-0.03em] text-[clamp(1.85rem,1.2rem+2.2vw,3rem)] text-navy">
                {INAUGURAL_IMPACT_COPY.highlights.heading}
              </h2>
            </div>
            <p className="m-0 text-[0.9375rem] text-slate-ink max-w-[44ch] sm:text-right">
              {INAUGURAL_IMPACT_COPY.highlights.subtitle}
            </p>
          </div>

          {/* Progress rail */}
          <div className="mt-6 h-1 w-full bg-navy/10 overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-orange transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ol className="lg:col-span-5 m-0 p-0 list-none flex flex-col border-t border-navy/15">
              {INAUGURAL_HIGHLIGHTS.map((item, idx) => {
                const active = idx === activeHighlightIndex;
                return (
                  <li key={item.id} className="border-b border-navy/15">
                    <button
                      type="button"
                      onClick={() => setActiveHighlightIndex(idx)}
                      aria-pressed={active}
                      className={`w-full text-left flex items-center gap-4 px-4 py-3.5 cursor-pointer transition-colors ${
                        active ? 'bg-navy text-ivory' : 'bg-transparent text-navy hover:bg-ivory'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 ${
                          active ? 'text-orange' : 'text-red'
                        }`}
                      >
                        {item.index}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block font-display font-semibold text-[0.975rem] leading-snug">
                          {item.title}
                        </span>
                        <span
                          className={`block font-mono text-[9.5px] uppercase tracking-[0.12em] ${
                            active ? 'text-ivory/68' : 'text-slate-ink'
                          }`}
                        >
                          {item.category}
                          {item.date ? ` · ${item.date}` : ''}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <article className="lg:col-span-7 border border-navy/18 bg-ivory p-6 sm:p-8 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-navy/14">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
                  {activeHighlight.index} · {activeHighlight.category}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">
                  {activeHighlight.date ?? 'Date pending verification'}
                </span>
              </div>

              <h3 className="m-0 font-display font-bold text-[1.75rem] tracking-[-0.025em] text-navy">
                {activeHighlight.title}
              </h3>

              <p className="m-0 text-[1rem] leading-[1.65] text-slate-ink max-w-[58ch]">
                {activeHighlight.summary}
              </p>

              {activeHighlight.image ? (
                <figure className="m-0 aspect-[16/10] border border-navy/14 overflow-hidden bg-navy">
                  <img
                    src={activeHighlight.image.src}
                    alt={activeHighlight.image.alt}
                    width={activeHighlight.image.width}
                    height={activeHighlight.image.height}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </figure>
              ) : (
                <div className="border border-dashed border-navy/25 bg-white/70 p-6 flex items-center gap-3 text-[0.875rem] text-slate-ink">
                  <Info size={16} className="text-orange shrink-0" aria-hidden="true" />
                  <span>{INAUGURAL_IMPACT_COPY.highlights.pendingPhotoNote}</span>
                </div>
              )}
            </article>
          </div>
        </Container>
      </section>

      {/* C05 — Institutional Contributions */}
      <section className="py-14 sm:py-20 bg-ivory border-b border-navy/15">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-navy/18">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-red">
                {INAUGURAL_IMPACT_COPY.contributions.eyebrow}
              </span>
              <h2 className="m-0 mt-1 font-display font-bold tracking-[-0.03em] text-[clamp(1.85rem,1.2rem+2.2vw,3rem)] text-navy">
                {INAUGURAL_IMPACT_COPY.contributions.heading}
              </h2>
            </div>
            <p className="m-0 text-[0.9375rem] text-slate-ink max-w-[44ch] sm:text-right">
              {INAUGURAL_IMPACT_COPY.contributions.subtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {INAUGURAL_CONTRIBUTIONS.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-navy/15 p-5 sm:p-6 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orange">
                    {item.role}
                  </span>
                  <CheckCircle2 size={14} className="text-navy/45 shrink-0" aria-hidden="true" />
                </div>
                <h3 className="m-0 font-display font-bold text-[1.15rem] text-navy">
                  {item.title}
                </h3>
                <p className="m-0 text-[0.875rem] leading-relaxed text-slate-ink">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          {INAUGURAL_LEADERSHIP_NOTE && INAUGURAL_LEADERSHIP_NOTE.verified && (
            <blockquote className="m-0 mt-8 bg-navy text-ivory p-7 sm:p-10 border-l-4 border-l-orange">
              <p className="m-0 font-editorial italic text-[clamp(1.25rem,1rem+0.9vw,1.85rem)] leading-[1.4]">
                “{INAUGURAL_LEADERSHIP_NOTE.quote}”
              </p>
              <footer className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-orange">
                {INAUGURAL_LEADERSHIP_NOTE.name} · {INAUGURAL_LEADERSHIP_NOTE.designation} ·{' '}
                {INAUGURAL_LEADERSHIP_NOTE.institution}
              </footer>
            </blockquote>
          )}
        </Container>
      </section>

      {/* C06 — Moments That Defined the Season (Archival Gallery) */}
      <section className="py-14 sm:py-20 bg-ivory-subtle border-b border-navy/15">
        <Container>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-navy/18">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-red">
                {INAUGURAL_IMPACT_COPY.gallery.eyebrow}
              </span>
              <h2 className="m-0 mt-1 font-display font-bold tracking-[-0.03em] text-[clamp(1.85rem,1.2rem+2.2vw,3rem)] text-navy">
                {INAUGURAL_IMPACT_COPY.gallery.heading}
              </h2>
            </div>
            <p className="m-0 text-[0.9375rem] text-slate-ink max-w-[44ch] sm:text-right">
              {INAUGURAL_IMPACT_COPY.gallery.subtitle}
            </p>
          </div>

          {verifiedPhotos.length > 0 ? (
            <>
              <div
                role="group"
                aria-label="Filter archival photographs"
                className="mt-6 flex flex-wrap items-center gap-2"
              >
                {INAUGURAL_IMPACT_COPY.gallery.filters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={galleryFilter === item.id}
                    onClick={() => {
                      setLightboxIndex(null);
                      setGalleryFilter(item.id);
                    }}
                    className={`min-h-[40px] px-4 text-[0.8125rem] font-semibold border cursor-pointer transition-colors ${
                      galleryFilter === item.id
                        ? 'bg-navy text-ivory border-navy'
                        : 'bg-white text-navy border-navy/20 hover:border-navy'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
                {filteredPhotos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative block w-full break-inside-avoid overflow-hidden border border-navy/16 bg-navy text-left cursor-pointer"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      className="w-full h-auto object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 inline-flex items-center justify-center w-8 h-8 bg-navy/80 border border-ivory/20 text-ivory group-hover:bg-orange group-hover:text-navy transition-colors"
                    >
                      <Maximize2 size={14} />
                    </span>
                    <span className="block p-3 bg-navy text-ivory border-t border-ivory/12">
                      <strong className="block font-display text-sm font-semibold">
                        {photo.title}
                      </strong>
                      <span className="block text-xs text-ivory/75 mt-0.5">{photo.caption}</span>
                    </span>
                  </button>
                ))}
              </div>

              <GalleryLightbox
                plates={filteredPhotos}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onNavigate={(next) => setLightboxIndex(next)}
              />
            </>
          ) : (
            <div className="mt-8 bg-white border border-dashed border-navy/25 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Info size={16} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
                <p className="m-0 text-[0.9375rem] text-slate-ink leading-relaxed max-w-[60ch]">
                  {INAUGURAL_IMPACT_COPY.gallery.emptyNotice}
                </p>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 min-h-[42px] px-4 border border-navy text-navy hover:bg-navy hover:text-ivory text-[0.875rem] font-semibold no-underline shrink-0 transition-colors"
              >
                <span>View Current Gallery</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </Container>
      </section>

      {/* C07 — Looking Ahead */}
      <section data-surface="navy" className="bg-navy text-ivory py-14 sm:py-20">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="flex flex-col gap-3 max-w-[60ch]">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-orange">
                {INAUGURAL_IMPACT_COPY.lookingAhead.eyebrow}
              </span>
              <h2 className="m-0 font-display font-bold tracking-[-0.035em] leading-[1.02] text-[clamp(2rem,1.25rem+3vw,3.75rem)] text-ivory">
                {INAUGURAL_IMPACT_COPY.lookingAhead.headingLine1}{' '}
                <em className="type-editorial-italic font-normal text-orange">
                  {INAUGURAL_IMPACT_COPY.lookingAhead.headingEmphasis}
                </em>
              </h2>
              <p className="m-0 text-[0.975rem] sm:text-[1.0625rem] leading-[1.65] text-ivory/80">
                {INAUGURAL_IMPACT_COPY.lookingAhead.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {INAUGURAL_IMPACT_COPY.lookingAhead.ctas.map((cta) =>
                cta.id === 'partner' ? (
                  <button
                    key={cta.id}
                    type="button"
                    onClick={() => setEnquiryOpen(true)}
                    className="inline-flex items-center gap-2 min-h-[46px] px-5 border border-ivory/30 bg-transparent text-ivory hover:border-orange hover:text-orange font-semibold text-[0.9375rem] cursor-pointer transition-colors"
                  >
                    <span>{cta.label}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    key={cta.id}
                    to={cta.to}
                    className={
                      cta.variant === 'primary'
                        ? 'inline-flex items-center gap-2 min-h-[46px] px-5 bg-orange text-navy hover:bg-[#E67700] font-semibold text-[0.9375rem] no-underline transition-colors'
                        : 'inline-flex items-center gap-2 min-h-[46px] px-5 border border-ivory/30 bg-transparent text-ivory hover:border-orange hover:text-orange font-semibold text-[0.9375rem] no-underline transition-colors'
                    }
                  >
                    <span>{cta.label}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ),
              )}
            </div>
          </div>
        </Container>
      </section>

      <PartnerEnquiryDialog open={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </div>
  );
}
