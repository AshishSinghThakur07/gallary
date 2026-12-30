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
import {
  DigitalFlowConnector,
  ExhibitionToCelebrationConnector,
  SelectionToConfirmationTransition,
} from './PhaseTransitions';
import { PreparationWindowTransition } from './PreparationPhaseAnimations';
import { AnimatedPrinterIcon } from './AnimatedPrinterIcon';
import { ProgrammeStageSlot } from './ProgrammeStageSlot';
import { detectProgrammeQuality } from './useStagePlayback';
import './programme.css';
import './programmeMaterials.css';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

/**
 * Unified museum-grade Warm-Ivory stage frame across ALL 12 stages (`01`–`12`).
 * Crisp 12px radius, subtle warm border `#DED9CF`, ~85% clean canvas `#FDFBF7`.
 */
function StageFrame({
  stage,
  sleekWide = false,
}: {
  stage: ProgrammeStageConfig;
  sleekWide?: boolean;
}) {
  return (
    <article
      id={`stage-${stage.id}`}
      data-stage-number={stage.number}
      data-batch-slot={stage.batchSlot}
      aria-label={stage.ariaDescription}
      className="prog-card flex flex-col min-w-0 overflow-hidden bg-[#FDFBF7] border border-[#DED9CF] rounded-none text-[#252525]"
    >
      <header className="flex items-baseline justify-center text-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 border-b border-[#DED9CF] bg-[#F8F6F0]">
        <div className="flex items-baseline justify-center gap-2.5 min-w-0">
          <span className="font-mono text-[0.8125rem] font-bold type-tabular tracking-[0.06em] shrink-0 text-[#B3262D]">
            {stage.number}
          </span>
          <h4 className="m-0 font-display font-bold text-[0.95rem] sm:text-[1.025rem] leading-tight tracking-[-0.015em] text-[#252525]">
            {stage.title}
          </h4>
        </div>
      </header>

      {/* Dedicated reserved-ratio animation canvas */}
      <div
        className={`prog-canvas relative w-full overflow-hidden flex items-center justify-center bg-[#FDFBF7] ${
          stage.panoramic
            ? 'aspect-[16/10] sm:aspect-[21/9] p-0'
            : sleekWide
              ? 'aspect-[16/10] md:aspect-[16/9] lg:aspect-auto lg:h-[256px] p-1 sm:p-1.5'
              : 'aspect-[16/10] p-1 sm:p-1.5'
        }`}
      >
        <ProgrammeStageSlot id={stage.visual} />
      </div>

    </article>
  );
}

/** Decorative non-interactive directional connector between adjacent stages. */
function StepConnector({
  direction,
  className = '',
}: {
  direction: 'right' | 'down';
  className?: string;
}) {
  if (direction === 'right') {
    return (
      <span aria-hidden="true" className={`prog-conn-right ${className}`}>
        <span className="block h-px w-full bg-[#CFC8BC]" />
        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[3.5px] border-b-[3.5px] border-l-[5px] border-t-transparent border-b-transparent border-l-[#B3262D]" />
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={`prog-conn-down ${className}`}>
      <span className="block w-px h-5 bg-[#CFC8BC]" />
      <span className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
    </span>
  );
}

function PhaseHeader({ phase }: { phase: ProgrammePhaseConfig }) {
  const words = phase.label.trim().split(' ');
  const last = words.pop();
  const lead = words.join(' ');
  return (
    <h3 className="type-subsection text-navy text-center pb-4 mb-6 border-b border-ivory-rule">
      {lead ? (
        <>
          {lead} <span className="heading-accent">{last}</span>
        </>
      ) : (
        phase.label
      )}
    </h3>
  );
}

/** Independent full-width transition seam connecting Phase 02 into Phase 03. */
function PhaseBridgeConnector() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col items-center justify-center pt-5 pb-1 sm:pt-6"
    >
      <span className="block w-px h-6 sm:h-7 bg-[#CFC8BC]" />
      <span className="w-0 h-0 border-l-[4.5px] border-r-[4.5px] border-t-[6px] border-l-transparent border-r-transparent border-t-[#E88A24]" />
    </div>
  );
}

/** Clean, chronological static print layout across all 3 phases & 12 stages. */
function PrintedProgramme() {
  return createPortal(
    <div className="printed-programme">
      <header className="printed-head">
        <p>{EVENT.name} · {PROGRAMME_INTRO.datesLabel}</p>
        <h2>
          Event <span className="heading-accent">programme</span>
        </h2>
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
 * RRGI TECHEXPO Event Programme (`#programme`).
 * Three cohesive warm-ivory architectural phases, 12 continuous stages (`01`–`12`),
 * disciplined maximum-3-column desktop / 2-column tablet / 1-column mobile grid.
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  const [phase1, phase2, phase3] = PROGRAMME_PHASES;
  const phase3Row1 = phase3.stages.slice(0, 3); // 06, 07, 08
  const phase3Row2 = phase3.stages.slice(3, 6); // 09, 10, 11
  const phase3Finale = phase3.stages[6];        // 12 (panoramic 21:9)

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
      className="prog-v2 relative w-full bg-[#F8F6F0] text-[#252525] overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] print:hidden"
    >
      <div style={{ paddingTop: compact ? 'var(--section-space-compact)' : 'var(--section-space)' }}>
        <Container>
          <header className="section-masthead">
            <h2 id="programme-heading" className="type-section-arch text-navy">Programme</h2>
            <div className="flex gap-5">
              {quality !== 'static' && (
                <button type="button" aria-pressed={isPaused} onClick={() => setIsPaused(p => !p)}
                  className="section-link cursor-pointer">
                  {isPaused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
                  {isPaused ? 'Play motion' : 'Pause motion'}
                </button>
              )}
              <button type="button" onClick={() => window.print()} className="prog-print-btn section-link cursor-pointer">
                <AnimatedPrinterIcon />
                Print
              </button>
            </div>
          </header>
        </Container>

        {/* PHASE 01 — ONLINE REGISTRATION & SELECTION (Warm Ivory Studio) */}
        <div
          id={phase1.id}
          data-surface="ivory"
          className="prog-phase-ivory w-full pt-4 pb-9"
        >
          <Container>
            <PhaseHeader phase={phase1} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-0 md:gap-x-6 lg:gap-x-7 md:gap-y-7">
              {phase1.stages.map((stage, idx) => (
                <div
                  key={stage.id}
                  className={`relative flex flex-col min-w-0 ${
                    idx === 2
                      ? 'md:col-span-2 md:max-w-[calc(50%-0.75rem)] md:mx-auto md:w-full lg:col-span-1 lg:max-w-none lg:mx-0'
                      : ''
                  }`}
                >
                  <StageFrame stage={stage} />
                  {/* Tablet centered connector linking row 1 (01-02) -> row 2 (03) */}
                  {idx === 2 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:flex lg:hidden flex-col items-center justify-center absolute left-1/2 -translate-x-1/2 -top-[1.6rem] pointer-events-none"
                    >
                      <span className="block w-px h-4 bg-[#CFC8BC]" />
                      <span className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
                    </span>
                  )}
                  {/* Desktop horizontal connectors (E01): 01 -> 02 -> 03 */}
                  {idx < 2 && (
                    <DigitalFlowConnector
                      direction="right"
                      delaySec={idx * 0.9}
                      className="hidden lg:block"
                    />
                  )}
                  {/* Tablet connector (E01): 01 -> 02 */}
                  {idx === 0 && (
                    <DigitalFlowConnector
                      direction="right"
                      delaySec={0}
                      className="hidden md:block lg:hidden"
                    />
                  )}
                  {/* Mobile vertical connector (E01) between every stage */}
                  {idx < 2 && (
                    <DigitalFlowConnector
                      direction="down"
                      delaySec={idx * 0.8}
                      className="flex md:hidden"
                    />
                  )}
                </div>
              ))}
            </div>
          </Container>
        </div>

        {/* E02 — SELECTION TO CONFIRMATION DOCUMENT HANDOVER */}
        <SelectionToConfirmationTransition />

        {/* PHASE 02 — CONFIRMATION & PREPARATION (Warm Stone Atelier) */}
        <div
          id={phase2.id}
          data-surface="ivory"
          className="prog-phase-blueprint w-full py-9 sm:py-11 lg:py-12 border-y border-[#DED9CF]"
        >
          <Container>
            <PhaseHeader phase={phase2} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-0 md:gap-x-7 lg:gap-x-8">
              {phase2.stages.map((stage, idx) => (
                <div key={stage.id} className="relative flex flex-col min-w-0">
                  <StageFrame stage={stage} sleekWide />
                  {idx === 0 && (
                    <>
                      <StepConnector
                        direction="right"
                        className="hidden md:block prog-conn-gap-lg"
                      />
                      <StepConnector
                        direction="down"
                        className="flex md:hidden"
                      />
                    </>
                  )}
                </div>
              ))}
            </div>

            <PreparationWindowTransition />

            <PhaseBridgeConnector />
          </Container>
        </div>

        {/* PHASE 03 — EXHIBITION DAY (Warm Ivory Architectural Catalogue) */}
        <div
          id={phase3.id}
          data-surface="ivory"
          className="prog-phase-exhibition w-full py-10 sm:py-14 lg:py-16 text-[#252525]"
        >
          <Container>
            <PhaseHeader phase={phase3} />

            {/* Standard Stages 06–11: Desktop 3×2 · Tablet 2×3 (zero orphans) · Mobile 1×6 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-0 md:gap-x-6 lg:gap-x-7 md:gap-y-7 lg:gap-y-10">
              {[...phase3Row1, ...phase3Row2].map((stage, idx) => {
                const isEndOfDesktopRow = idx === 2 || idx === 5;
                const isEndOfTabletRow = idx % 2 === 1;
                return (
                  <div key={stage.id} className="relative flex flex-col min-w-0">
                    <StageFrame stage={stage} />
                    {/* Desktop horizontal arrow inside each 3-stage row */}
                    {!isEndOfDesktopRow && (
                      <StepConnector direction="right" className="hidden lg:block" />
                    )}
                    {/* Desktop centered downward connector linking Row 01 -> Row 02 */}
                    {idx === 1 && (
                      <span
                        aria-hidden="true"
                        className="hidden lg:flex flex-col items-center justify-center absolute left-1/2 -translate-x-1/2 -bottom-[2.15rem] pointer-events-none"
                      >
                        <span className="block w-px h-5 bg-[#CFC8BC]" />
                        <span className="w-0 h-0 border-l-[4px] border-r-[4px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
                      </span>
                    )}
                    {/* Tablet horizontal arrow inside each 2-stage row */}
                    {!isEndOfTabletRow && (
                      <StepConnector direction="right" className="hidden md:block lg:hidden" />
                    )}
                    {/* Tablet vertical connector linking row 1->2 and row 2->3 */}
                    {(idx === 1 || idx === 3) && (
                      <span
                        aria-hidden="true"
                        className="hidden md:flex lg:hidden flex-col items-center justify-center absolute -left-3 -bottom-[1.6rem] -translate-x-1/2 pointer-events-none"
                      >
                        <span className="block w-px h-4 bg-[#CFC8BC]" />
                        <span className="w-0 h-0 border-l-[3.5px] border-r-[3.5px] border-t-[5px] border-l-transparent border-r-transparent border-t-[#B3262D]" />
                      </span>
                    )}
                    {/* Mobile vertical arrow between every stage */}
                    {idx < 5 && (
                      <StepConnector direction="down" className="flex md:hidden" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* E04 — EXHIBITION TO CELEBRATION CONVERGING CONDUIT */}
            <ExhibitionToCelebrationConnector />

            {/* Final Row: Full-Width Panoramic Stage 12 (21:9 on sm+, 16:10 on phones) */}
            <StageFrame stage={phase3Finale} />

            <p className="mt-6 text-sm text-slate-ink max-sm:text-center">{PROGRAMME_INTRO.printDisclaimer}</p>
          </Container>
        </div>
      </div>

      <PrintedProgramme />
    </section>
  );
}
