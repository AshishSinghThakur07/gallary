import { useEffect, useMemo, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { Container, OrangeAsterisk, PaperEdge } from '@/components';
import { PROGRAMME_INTRO, PROGRAMME_TWO_DAY_CONFIG } from '@/config/programme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { IdeaToRealityTransition } from './IdeaToRealityTransition';
import { ProgrammeDaySection } from './ProgrammeDaySection';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

/**
 * Section 06 (`#programme`) — PG-02 Interactive Two-Day Exhibition Journey.
 *
 * Structure:
 *  1. Warm Ivory Editorial Masthead ("From Ideas to Reality.")
 *  2. Horizontal Two-Day Journey Navigation Bar with animated orange progress line
 *  3. Day 01 — Online · Ideas Take Shape (Warm Ivory + 3D Digital Workspace + 3 stages)
 *  4. Signature Bridge — Digital Blueprint to Physical Prototype (Ivory → Navy scrub)
 *  5. Day 02 — On Campus · Ideas Come to Life (Deep Navy + 3D Arena + 4 stages)
 *  6. Honest Schedule Disclaimer & Print Control
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [activeDayId, setActiveDayId] = useState<'day-01' | 'day-02'>('day-01');
  const [activeStageId, setActiveStageId] = useState<string>('idea-development');

  const day01 = PROGRAMME_TWO_DAY_CONFIG[0];
  const day02 = PROGRAMME_TWO_DAY_CONFIG[1];

  const allStages = useMemo(
    () => [
      ...day01.stages.map((s) => ({ ...s, dayNumber: '01' as const })),
      ...day02.stages.map((s) => ({ ...s, dayNumber: '02' as const })),
    ],
    [day01.stages, day02.stages],
  );

  const activeStageIdx = Math.max(
    0,
    allStages.findIndex((s) => s.id === activeStageId),
  );
  const progressPct = ((activeStageIdx + 1) / Math.max(1, allStages.length)) * 100;

  // Scroll-spy illuminating relevant day/stage without shifting surrounding layout
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const stageNodes = Array.from(
      root.querySelectorAll<HTMLElement>('[data-programme-stage]'),
    );
    const dayNodes = Array.from(
      root.querySelectorAll<HTMLElement>('[data-programme-day]'),
    );

    const stageObs = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        const id = hit.target.getAttribute('data-programme-stage');
        if (id) setActiveStageId(id);
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: 0.1 },
    );

    const dayObs = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!hit) return;
        const dId = hit.target.getAttribute('data-programme-day');
        if (dId === 'day-01' || dId === 'day-02') setActiveDayId(dId);
      },
      { rootMargin: '-22% 0px -55% 0px', threshold: 0.05 },
    );

    stageNodes.forEach((n) => stageObs.observe(n));
    dayNodes.forEach((n) => dayObs.observe(n));

    return () => {
      stageObs.disconnect();
      dayObs.disconnect();
    };
  }, []);

  const jumpToId = (domId: string, dayId: 'day-01' | 'day-02', stageId?: string) => {
    setActiveDayId(dayId);
    if (stageId) setActiveStageId(stageId);
    document.getElementById(domId)?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      ref={rootRef}
      id="programme"
      data-surface="ivory"
      aria-labelledby="programme-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] print:bg-white"
    >
      <PaperEdge
        variant="folded"
        fill="var(--palette-ivory)"
        backFill="var(--palette-ivory-subtle)"
        layerFill="#D9D3C4"
        position="top"
      />

      {/* Masthead Header */}
      <Container className="relative z-[1]">
        <div
          className={cn(
            'flex flex-col gap-3 pb-7 border-b-2 border-navy',
            compact ? 'pt-10' : 'pt-16 sm:pt-20',
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-sans font-semibold uppercase text-[0.6875rem] sm:text-[0.75rem] tracking-[0.14em] text-red">
              {PROGRAMME_INTRO.chapterLabel.toUpperCase()}
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-ink">
              {PROGRAMME_INTRO.tagline}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <h2
              id="programme-heading"
              className="m-0 type-section-arch normal-case not-italic text-navy"
            >
              {PROGRAMME_INTRO.heading.line1}{' '}
              <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                {PROGRAMME_INTRO.heading.line2Emphasis}
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:justify-end shrink-0">
              <div className="flex flex-col lg:items-end leading-tight">
                <span className="type-label text-navy">{PROGRAMME_INTRO.dateStatus}</span>
                <span className="text-[0.8125rem] text-slate-ink">
                  {PROGRAMME_INTRO.timezoneNote}
                </span>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-navy bg-white text-navy hover:bg-orange rounded-none type-label cursor-pointer transition-colors print:hidden focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                <Printer size={14} aria-hidden="true" />
                <span>Print Schedule</span>
              </button>
            </div>
          </div>

          <p className="m-0 pt-1 font-sans text-[0.95rem] sm:text-[1.0625rem] leading-[1.6] text-slate-ink max-w-[66ch]">
            {PROGRAMME_INTRO.description}
          </p>
        </div>
      </Container>

      {/* Interactive Two-Day Journey Navigation Bar (sticky only on md+ to keep mobile clean) */}
      <nav
        aria-label="Two-day exhibition journey navigation"
        className="md:sticky md:top-[var(--header-height-desktop-scrolled)] z-20 w-full bg-ivory/96 backdrop-blur-sm border-b border-navy/20 print:hidden"
      >
        {/* Thin animated orange progress connector line */}
        <div className="relative h-[3px] w-full bg-navy/10 overflow-hidden">
          <div
            aria-hidden="true"
            className="h-full bg-orange transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct.toFixed(1)}%` }}
          />
        </div>

        <Container>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 py-2.5">
            {/* Day 01 Jump Group */}
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => jumpToId('programme-day-01', 'day-01', day01.stages[0].id)}
                className={cn(
                  'px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] border rounded-none cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-orange',
                  activeDayId === 'day-01'
                    ? 'bg-navy border-navy text-ivory'
                    : 'bg-white border-navy/22 text-navy hover:border-navy',
                )}
              >
                Day 01 · Online
              </button>
              {day01.stages.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToId(`programme-stage-${s.id}`, 'day-01', s.id)}
                  className={cn(
                    'px-1.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] bg-transparent border-0 border-b-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-orange',
                    activeStageId === s.id
                      ? 'text-navy border-orange'
                      : 'text-slate-ink border-transparent hover:text-navy',
                  )}
                >
                  {s.shortLabel}
                </button>
              ))}
            </div>

            {/* Thin desktop connecting bridge */}
            <span
              aria-hidden="true"
              className="hidden xl:inline-block h-[1px] flex-1 mx-4 bg-gradient-to-r from-navy/20 via-orange to-navy/20"
            />

            {/* Day 02 Jump Group */}
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => jumpToId('programme-day-02', 'day-02', day02.stages[0].id)}
                className={cn(
                  'px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] border rounded-none cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-orange',
                  activeDayId === 'day-02'
                    ? 'bg-orange border-orange text-navy'
                    : 'bg-white border-navy/22 text-navy hover:border-navy',
                )}
              >
                Day 02 · On Campus
              </button>
              {day02.stages.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToId(`programme-stage-${s.id}`, 'day-02', s.id)}
                  className={cn(
                    'px-1.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] bg-transparent border-0 border-b-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-orange',
                    activeStageId === s.id
                      ? 'text-navy border-orange'
                      : 'text-slate-ink border-transparent hover:text-navy',
                  )}
                >
                  {s.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </nav>

      {/* DAY 01 — ONLINE: Ideas Take Shape (Warm Ivory) */}
      <ProgrammeDaySection
        config={day01}
        activeStageId={activeStageId}
        reducedMotion={prefersReducedMotion}
        onActivateStage={(id) => {
          setActiveDayId('day-01');
          setActiveStageId(id);
        }}
      />

      {/* SIGNATURE TRANSITION — Digital Blueprint to Physical Prototype */}
      <IdeaToRealityTransition reducedMotion={prefersReducedMotion} />

      {/* DAY 02 — ON CAMPUS: Ideas Come to Life (Deep Navy) */}
      <ProgrammeDaySection
        config={day02}
        activeStageId={activeStageId}
        reducedMotion={prefersReducedMotion}
        onActivateStage={(id) => {
          setActiveDayId('day-02');
          setActiveStageId(id);
        }}
      />

      {/* Honest Disclaimer Closing Strip */}
      <div className="w-full bg-[#0C1529] text-ivory border-t border-ivory/15 py-6">
        <Container>
          <div className="flex items-start gap-2.5">
            <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
            <p className="type-label text-ivory/78 leading-relaxed m-0">
              {PROGRAMME_INTRO.disclaimer}
            </p>
          </div>
        </Container>
      </div>
    </section>
  );
}
