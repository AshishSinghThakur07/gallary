import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus, Printer } from 'lucide-react';
import {
  Container,
  ExhibitionStamp,
  OrangeAsterisk,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  SectionChapter,
} from '@/components';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { StaticSceneFallback } from '@/components/internal-exhibition/StaticSceneFallback';
import { PROGRAMME_INTRO, PROGRAMME_SESSIONS } from '@/config/programme';
import { cn } from '@/lib/cn';

const ProgrammeBookletStage = lazy(() =>
  import('@/components/internal-exhibition/scenes/ProgrammeBookletScene'),
);

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

/**
 * Section 06 (`#programme`) — A Day of Discovery.
 * Two-column printed exhibition programme sheet with folded-paper top edge,
 * sticky programme header, print-friendly action, and accessible expandable rows.
 * All schedule information remains immediately readable (zero hidden-until-animated copy).
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    PROGRAMME_SESSIONS[0]?.id ?? null,
  );

  return (
    <section
      id="programme"
      data-surface="ivory"
      aria-labelledby="programme-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] print:bg-white"
    >
      {/* S05 -> S06 Folded Paper Edge */}
      <PaperEdge
        variant="folded"
        fill="var(--palette-ivory)"
        backFill="var(--palette-ivory-subtle)"
        layerFill="#D9D3C4"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container
        className="relative z-[1]"
        as="div"
      >
        <div
          style={{
            paddingBlock: compact ? 'var(--section-space-compact)' : 'var(--section-space)',
          }}
        >
          <div className="editorial-grid items-start gap-y-12 lg:gap-y-0">
            {/* LEFT — Sticky Programme Summary */}
            <aside className="col-span-4 md:col-span-8 lg:col-span-4 lg:sticky lg:top-28 flex flex-col gap-6 lg:pr-6">
              <SectionChapter index="06" label="A Day of Discovery" />

              <h2
                id="programme-heading"
                className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.2rem+3.4vw,4.5rem)]"
              >
                {PROGRAMME_INTRO.heading.line1}{' '}
                <span className="block type-editorial-italic font-normal text-red tracking-[-0.02em]">
                  {PROGRAMME_INTRO.heading.line2Emphasis}
                </span>
              </h2>

              <p className="type-body text-slate-ink max-w-[34ch] m-0">
                {PROGRAMME_INTRO.description}
              </p>

              <div className="pt-4 border-t border-ivory-rule flex flex-col gap-2">
                <span className="type-label text-navy">{PROGRAMME_INTRO.dateStatus}</span>
                <span className="text-[0.875rem] text-slate-ink">
                  {PROGRAMME_INTRO.timezoneNote}
                </span>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 w-fit min-h-[44px] px-4 py-2 border border-navy/30 bg-white text-navy hover:border-navy hover:bg-orange transition-colors rounded-none type-label cursor-pointer print:hidden"
              >
                <Printer size={14} aria-hidden="true" />
                <span>Print Programme</span>
              </button>

              {/* Animated Physical 3D Exhibition Programme Booklet */}
              <div className="pt-2 print:hidden">
                <PaperSceneFrame
                  stampLabel="Printed Booklet"
                  stampSublabel="3D Programme"
                  caption="Interactive exhibition booklet opening to preview the event flow."
                  tone="white"
                  aspectClass="aspect-[4/3]"
                  layered
                >
                  <Suspense
                    fallback={
                      <StaticSceneFallback
                        title="RRGI Exhibition Programme Booklet"
                        variant="booklet"
                      />
                    }
                  >
                    <ProgrammeBookletStage />
                  </Suspense>
                </PaperSceneFrame>
              </div>
            </aside>

            {/* RIGHT — Printed Programme Sheet */}
            <div className="col-span-4 md:col-span-8 lg:col-span-8 min-w-0">
              <PaperFrame tone="white" layered foldedCorner>
                <div className="p-3 sm:p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-navy/20">
                    <ExhibitionStamp
                      label="Event Flow"
                      sublabel="Main Campus Atrium"
                      tone="orange"
                    />
                    <span className="type-label type-tabular text-slate-ink">
                      {PROGRAMME_SESSIONS.length} Segments
                    </span>
                  </div>

                  <ol className="relative m-0 p-0 list-none divide-y divide-ivory-rule">
                    {PROGRAMME_SESSIONS.map((session) => {
                      const isOpen = expandedId === session.id;
                      const panelId = `programme-panel-${session.id}`;
                      return (
                        <li key={session.id} className="relative py-6 pl-6 border-l border-navy/18 ml-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute left-[-5px] top-8 w-[9px] h-[9px] rounded-full transition-colors',
                              isOpen ? 'bg-orange' : 'bg-navy/45',
                            )}
                          />

                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="font-display font-bold type-tabular text-red text-[1rem]">
                                  {session.time}
                                </span>
                                <span className="type-label text-slate-ink">
                                  {session.category}
                                </span>
                                <span className="type-label text-navy">
                                  · {session.venue}
                                </span>
                              </div>
                              <h3 className="m-0 font-display font-semibold text-navy text-[clamp(1.15rem,1rem+0.6vw,1.5rem)] leading-snug">
                                {session.title}
                              </h3>
                              <p className="text-[0.9375rem] text-slate-ink leading-relaxed m-0 max-w-xl">
                                {session.summary}
                              </p>
                            </div>

                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              onClick={() => setExpandedId(isOpen ? null : session.id)}
                              aria-label={isOpen ? `Collapse ${session.title}` : `Expand ${session.title}`}
                              className={cn(
                                'shrink-0 self-start inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-none border transition-colors cursor-pointer bg-transparent print:hidden',
                                isOpen
                                  ? 'border-navy bg-orange text-navy'
                                  : 'border-navy/25 text-navy hover:border-navy',
                              )}
                            >
                              <span className="type-label">{isOpen ? 'Hide' : 'Details'}</span>
                              {isOpen ? <Minus size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                            </button>
                          </div>

                          {isOpen && (
                            <div
                              id={panelId}
                              className="mt-4 pt-4 border-t border-ivory-rule flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                            >
                              <div className="flex flex-col gap-1 max-w-xl">
                                {session.details && (
                                  <p className="text-[0.875rem] text-slate-ink leading-relaxed m-0">
                                    {session.details}
                                  </p>
                                )}
                                <span className="type-label text-navy">
                                  Duration: {session.duration ?? 'Open access'}
                                </span>
                              </div>
                              {session.categoryLink && (
                                <Link
                                  to={session.categoryLink.to}
                                  className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-navy border-b border-orange hover:text-red no-underline py-0.5 shrink-0"
                                >
                                  <span>{session.categoryLink.label}</span>
                                  <ArrowUpRight size={14} aria-hidden="true" />
                                </Link>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <div className="mt-6 pt-5 border-t border-navy/20 flex items-start gap-2.5">
                    <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
                    <p className="type-label text-slate-ink leading-relaxed m-0">
                      {PROGRAMME_INTRO.disclaimer}
                    </p>
                  </div>
                </div>
              </PaperFrame>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
