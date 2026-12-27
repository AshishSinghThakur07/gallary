import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import {
  Container,
  ExhibitionStamp,
  OrangeAsterisk,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  SectionChapter,
} from '@/components';
import {
  LEADERSHIP_INTRO,
  PRIMARY_LEADERSHIP_MESSAGE,
  type LeadershipMessageRecord,
} from '@/config/leadership';
import { ALL_PROJECTS } from '@/config/projects';
import { STATISTICS_CONTENT } from '@/config/statistics';

export interface LeadershipMessageProps {
  record?: LeadershipMessageRecord;
}

/**
 * Section 05 (`#innovators`) — Minds Behind the Ideas.
 * Unifies:
 *   1. Deep Navy editorial showcase of the verified student maker collectives
 *      from `ALL_PROJECTS` + verified scale figures (zero fabricated names/portraits).
 *   2. Warm Ivory institutional leadership letter presented as a folded paper spread.
 */
export function LeadershipMessage({
  record = PRIMARY_LEADERSHIP_MESSAGE,
}: LeadershipMessageProps) {
  const [portraitError, setPortraitError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const disclosureId = useId();

  const hasPortrait = Boolean(record.portrait?.src && !portraitError);
  const hasExtended = Boolean(record.extendedParagraphs && record.extendedParagraphs.length > 0);
  const collectives = ALL_PROJECTS.filter((p) => Boolean(p.team));

  return (
    <section
      id="innovators"
      data-surface="navy"
      aria-labelledby="innovators-heading"
      className="relative w-full bg-navy text-ivory overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S04 -> S05 Irregular Photographic Paper Edge */}
      <PaperEdge
        variant="torn"
        fill="var(--palette-navy)"
        backFill="var(--palette-ivory)"
        position="top"
        flipX
      />
      <PaperTexture tone="dark" />

      {/* PART A — VERIFIED STUDENT COLLECTIVES (Deep Navy) */}
      <div className="relative z-[1] py-14 md:py-20 lg:py-24">
        <Container>
          <div className="editorial-grid items-end gap-y-6 pb-10 border-b border-ivory/15">
            <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-4">
              <SectionChapter index="05" label="Minds Behind the Ideas" tone="dark" />
              <h2
                id="innovators-heading"
                className="m-0 font-display font-semibold text-ivory leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.2vw,5.5rem)]"
              >
                Young Minds.{' '}
                <span className="type-editorial-italic font-normal text-orange tracking-[-0.02em]">
                  Extraordinary
                </span>{' '}
                Ideas.
              </h2>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2 lg:items-end lg:text-right">
              <p className="type-body text-ivory/78 max-w-sm lg:ml-auto m-0">
                Behind every working prototype and gallery plate stands a student
                studio collective collaborating across disciplines at RRGI.
              </p>
            </div>
          </div>

          {/* Verified participation figures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-ivory/15 border-b border-ivory/15 py-8">
            {[
              STATISTICS_CONTENT.secondary,
              STATISTICS_CONTENT.supporting[1],
              STATISTICS_CONTENT.featured,
            ].map((stat) => (
              <div key={stat.id} className="py-4 sm:py-0 sm:px-6 first:sm:pl-0 flex flex-col gap-1">
                <span className="font-display font-bold type-tabular text-orange text-[clamp(2.25rem,1.6rem+2.2vw,3.5rem)] leading-none">
                  {stat.value}
                </span>
                <span className="type-label text-ivory">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Dimensional CSS-3D exhibition wall of student studio collectives */}
          <div
            className="pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            style={{ perspective: '1200px' }}
          >
            {collectives.map((project, idx) => (
              <Link
                key={project.id}
                to={project.to}
                className="group flex flex-col justify-between gap-4 p-5 border border-ivory/22 bg-navy-elevated hover:border-orange transition-[transform,border-color,box-shadow] duration-300 ease-[var(--ease-editorial)] hover:-translate-y-1 hover:[transform:translateY(-4px)_rotateX(1.5deg)_rotateY(-1deg)] shadow-[0_14px_30px_rgba(0,0,0,0.22)] no-underline text-ivory rounded-none"
                style={{ transformOrigin: 'center bottom' }}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="type-label type-tabular text-orange">
                      {String(idx + 1).padStart(2, '0')} · {project.category}
                    </span>
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="text-ivory/45 group-hover:text-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                  <h3 className="m-0 font-display font-semibold text-[1.25rem] leading-snug text-ivory">
                    {project.team}
                  </h3>
                  <p className="text-[0.875rem] text-ivory/72 leading-relaxed m-0">
                    Lead showcase: {project.title} — {project.stall ?? 'Main Campus Atrium'}.
                  </p>
                </div>
                <span className="type-label text-ivory/60 pt-3 border-t border-ivory/12">
                  View Exhibit Sheet
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </div>

      {/* PART B — LEADERSHIP MESSAGE EDITORIAL LETTER (Warm Ivory Subtle paper spread) */}
      <div data-surface="ivory" className="relative bg-ivory-subtle text-navy">
        <PaperEdge
          variant="deckled"
          fill="var(--palette-ivory-subtle)"
          backFill="var(--palette-navy)"
          position="top"
        />
        <PaperTexture tone="light" />

        <Container className="relative z-[1] py-14 md:py-20 lg:py-24">
          <PaperFrame tone="ivory" layered foldedCorner className="max-w-5xl mx-auto">
            <div className="p-4 sm:p-8 md:p-10 lg:p-12 flex flex-col gap-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-navy/20">
                <ExhibitionStamp
                  label="Institutional Letter"
                  sublabel={LEADERSHIP_INTRO.eventLabel}
                  tone="dark"
                />
                <span className="type-label text-slate-ink">
                  {LEADERSHIP_INTRO.chapterLabel}
                </span>
              </div>

              <div className="editorial-grid items-start gap-y-8">
                {hasPortrait && record.portrait && (
                  <div className="col-span-4 md:col-span-3 lg:col-span-4">
                    <div className="aspect-[4/5] overflow-hidden border border-navy/18 bg-white">
                      <img
                        src={record.portrait.src}
                        alt={record.portrait.alt}
                        width={record.portrait.width}
                        height={record.portrait.height}
                        loading="lazy"
                        decoding="async"
                        onError={() => setPortraitError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}

                <div
                  className={
                    hasPortrait
                      ? 'col-span-4 md:col-span-5 lg:col-span-8 flex flex-col gap-6'
                      : 'col-span-4 md:col-span-8 lg:col-span-12 flex flex-col gap-6'
                  }
                >
                  <h3 className="m-0 font-display font-semibold text-navy text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-[1.06] tracking-[-0.025em]">
                    {LEADERSHIP_INTRO.heading.line1}{' '}
                    <span className="type-editorial-italic font-normal text-red">
                      {LEADERSHIP_INTRO.heading.line2Emphasis}
                    </span>
                  </h3>

                  <blockquote className="m-0 type-editorial-italic font-normal text-navy leading-[1.24] tracking-[-0.015em] text-[clamp(1.5rem,1.1rem+1.6vw,2.625rem)] border-l-2 border-orange pl-5">
                    {record.excerptPrefix}
                    <span className="text-red">{record.excerptEmphasis}</span>
                    {record.excerptSuffix}
                  </blockquote>

                  <div className="flex flex-col gap-4 max-w-2xl">
                    {record.paragraphs.map((paragraph, idx) => (
                      <p key={idx} className="type-body text-slate-ink leading-[1.7] m-0">
                        {paragraph}
                      </p>
                    ))}
                    {hasExtended && expanded && (
                      <div id={disclosureId} className="flex flex-col gap-4">
                        {record.extendedParagraphs?.map((paragraph, idx) => (
                          <p key={idx} className="type-body text-slate-ink leading-[1.7] m-0">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    )}
                    {hasExtended && (
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={disclosureId}
                        onClick={() => setExpanded((prev) => !prev)}
                        className="inline-flex items-center gap-2 w-fit py-1.5 font-sans font-semibold text-[0.9375rem] text-navy border-b-2 border-orange hover:text-red transition-colors cursor-pointer bg-transparent"
                      >
                        <span>{expanded ? 'Show Less' : 'Read Full Message'}</span>
                        {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                      </button>
                    )}
                  </div>

                  <div className="pt-6 border-t border-navy/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-display font-semibold text-navy text-[1.25rem]">
                        {record.name ?? 'Institutional Leadership'}
                      </span>
                      <span className="text-[0.875rem] text-slate-ink">
                        {record.designation ?? 'Designation Pending Confirmation'}
                      </span>
                      <span className="type-label text-navy pt-0.5">{record.institution}</span>
                    </div>
                    {!record.isApproved && (
                      <div className="flex items-start gap-2 max-w-xs">
                        <OrangeAsterisk size={10} strokeWidth={2.6} className="mt-1 shrink-0" />
                        <span className="type-label text-slate-ink leading-snug">
                          {LEADERSHIP_INTRO.disclaimer}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </PaperFrame>
        </Container>
      </div>
    </section>
  );
}
