import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play } from 'lucide-react';
import { Container } from '@/components';
import { EVENT } from '@/config/event';
import {
  PROGRAMME_INTRO,
  PROGRAMME_PHASES,
  type ProgrammePhaseConfig,
  type ProgrammeStageConfig,
} from '@/config/programme';
import { AnimatedPrinterIcon } from './AnimatedPrinterIcon';
import { DayTransitionDivider } from './DayTransitionDivider';
import { ProgrammeStageSlot } from './ProgrammeStageSlot';
import { detectProgrammeQuality } from './useStagePlayback';
import '@/components/material-cta/materialCta.css';
import './programme.css';
import './programmeMaterials.css';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

/**
 * Compact Swiss editorial activity tile preserving the original Warm-Ivory
 * frame identity (`#FDFBF7` canvas, `#F8F6F0` centered header, `#DED9CF` border,
 * `#B3262D` monospace number, `#252525` display title) with subtle rounded corners
 * and frame heights reduced from the original baseline (desktop ~-8.6%, tablet ~-7.2%).
 */
function StageFrame({ stage }: { stage: ProgrammeStageConfig }) {
  const isFullBleedCeremony = stage.visual === 'results-ceremony';
  return (
    <article
      id={`stage-${stage.id}`}
      data-stage-number={stage.number}
      data-batch-slot={stage.batchSlot}
      aria-label={stage.ariaDescription}
      className="prog-card flex flex-col h-full min-w-0 overflow-hidden bg-[#FDFBF7] border border-[#DED9CF] rounded-[10px] md:rounded-[12px] lg:rounded-[14px] text-[#252525]"
    >
      <header
        className={`flex items-center sm:items-baseline justify-center text-center gap-1.5 sm:gap-2.5 px-2.5 py-2 sm:px-[18px] sm:py-[11px] border-b border-[#DED9CF] bg-[#F8F6F0] ${
          stage.mobileFull
            ? 'min-h-[40px] sm:min-h-[42px]'
            : 'min-h-[48px] sm:min-h-[42px]'
        }`}
      >
        <span className="font-mono text-[0.6875rem] sm:text-[0.8125rem] font-bold type-tabular tracking-[0.06em] shrink-0 text-[#B3262D]">
          {stage.number}
        </span>
        <h4 className="m-0 font-display font-bold text-[0.75rem] min-[390px]:text-[0.8125rem] sm:text-[0.95rem] lg:text-[1.025rem] leading-[1.18] sm:leading-tight tracking-[-0.015em] text-[#252525] text-balance">
          {stage.title}
        </h4>
      </header>

      {/* Dedicated reserved-ratio animation frame acting as the replay trigger */}
      <div
        className={`prog-canvas relative w-full overflow-hidden flex items-center justify-center bg-[#FDFBF7] mt-auto ${
          stage.mobileFull
            ? 'aspect-[2.08/1] md:aspect-auto md:h-[192px] lg:h-[234px]'
            : 'aspect-[1.32/1] md:aspect-auto md:h-[192px] lg:h-[234px]'
        } ${isFullBleedCeremony ? 'p-0' : 'p-1 sm:p-1.5'}`}
      >
        <ProgrammeStageSlot id={stage.visual} />
      </div>
    </article>
  );
}

function DayHeading({ phase }: { phase: ProgrammePhaseConfig }) {
  const words = phase.subtitle.trim().split(' ');
  const last = words.pop();
  const lead = words.join(' ');
  return (
    <h3 className="type-subsection text-navy text-center pb-3 sm:pb-3.5 mb-4 sm:mb-5 lg:mb-6 border-b border-ivory-rule">
      <span>{phase.dayTitle}</span>
      <span className="mx-2 sm:mx-2.5" aria-hidden="true">·</span>
      {lead ? (
        <>
          {lead} <span className="heading-accent">{last}</span>
        </>
      ) : (
        <span className="heading-accent">{phase.subtitle}</span>
      )}
    </h3>
  );
}

/** Static chronological print broadsheet reflecting the unified Two-Day programme. */
function PrintedProgramme() {
  return createPortal(
    <div className="printed-programme">
      <header className="printed-head">
        <p>{EVENT.name} · {PROGRAMME_INTRO.datesLabel}</p>
        <h2>Event Programme</h2>
      </header>
      {PROGRAMME_PHASES.map((phase) => (
        <article key={phase.id}>
          <h3>{phase.label}</h3>
          {phase.stages.map((stage) => (
            <section key={stage.id}>
              <strong>{stage.number} · {stage.title}</strong>
              {stage.meta && <span> — {stage.meta}</span>}
              <p>{stage.ariaDescription}</p>
            </section>
          ))}
        </article>
      ))}
      <p className="printed-note">{PROGRAMME_INTRO.printDisclaimer}</p>
    </div>,
    document.body,
  );
}

/**
 * RRGI TECHEXPO Two-Day Editorial Event Programme (`#programme`).
 * - Day 1 · Online submissions (`#phase-01`): 5 tiles (3 + 2 balanced 6-col desktop / 2+2+1 mobile)
 * - Single animated transition divider bridging Day 1 -> Day 2
 * - Day 2 · Campus exhibition (`#phase-03`): 6 tiles (3×2 desktop / 2×3 mobile)
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  const [day1, day2] = PROGRAMME_PHASES;

  const sectionRef = useRef<HTMLElement>(null);
  const [sectionInView, setSectionInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [quality, setQuality] = useState(() => detectProgrammeQuality());

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = () => setQuality(detectProgrammeQuality());
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.04 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="programme"
      data-surface="ivory"
      data-inview={sectionInView ? 'true' : 'false'}
      data-quality={quality}
      data-paused={isPaused ? 'true' : 'false'}
      aria-labelledby="programme-heading"
      className="prog-v2 relative w-full bg-[#F7F4EC] text-[#101B35] overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] print:hidden"
    >
      <div
        style={{
          paddingBlock: compact
            ? 'var(--section-space-compact)'
            : 'var(--section-space)',
        }}
      >
        <Container className="max-w-[1380px] max-md:px-[clamp(16px,4.5vw,20px)]">
          <header className="section-masthead">
            <h2 id="programme-heading" className="type-section-arch">
              Event <span className="heading-accent">Programme</span>
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {quality !== 'static' && (
                <button
                  type="button"
                  aria-pressed={isPaused}
                  onClick={() => setIsPaused((p) => !p)}
                  className="mcta-key-btn"
                >
                  <span className="mcta-key-led" aria-hidden="true" />
                  {isPaused ? <Play size={13} strokeWidth={2.2} aria-hidden /> : <Pause size={13} strokeWidth={2.2} aria-hidden />}
                  <span>{isPaused ? 'Play motion' : 'Pause motion'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="prog-print-btn mcta-key-btn"
              >
                <AnimatedPrinterIcon />
                <span>Print</span>
              </button>
            </div>
          </header>

          {/* DAY 1 · ONLINE SUBMISSIONS (5 tiles: 6-col desktop 3+2, 2-col mobile 2+2+1) */}
          <div id={day1.id} className="prog-day-block">
            <DayHeading phase={day1} />
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-x-2.5 gap-y-3 sm:gap-4 lg:gap-[18px]">
              {day1.stages.map((stage, idx) => (
                <div
                  key={stage.id}
                  className={`min-w-0 ${
                    idx < 3
                      ? 'col-span-1 lg:col-span-2'
                      : idx === 3
                        ? 'col-span-1 lg:col-span-3'
                        : 'col-span-2 lg:col-span-3'
                  }`}
                >
                  <StageFrame stage={stage} />
                </div>
              ))}
            </div>
          </div>

          {/* SINGLE ANIMATED DAY TRANSITION DIVIDER */}
          <DayTransitionDivider targetId={day2.id} />

          {/* DAY 2 · CAMPUS EXHIBITION (6 tiles: 3×2 desktop, 2×3 mobile) */}
          <div id={day2.id} className="prog-day-block">
            <DayHeading phase={day2} />
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-2.5 gap-y-3 sm:gap-4 lg:gap-[18px]">
              {day2.stages.map((stage) => (
                <div key={stage.id} className="min-w-0">
                  <StageFrame stage={stage} />
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 text-sm text-slate-ink text-center">
            {PROGRAMME_INTRO.printDisclaimer}
          </p>
        </Container>
      </div>

      <PrintedProgramme />
    </section>
  );
}
