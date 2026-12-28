import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { ProgrammeStage } from '@/config/programme';
import { cn } from '@/lib/cn';
import { ClosingCeremonyAnim } from './activities/ClosingCeremonyAnim';
import { ExhibitionShowcaseAnim } from './activities/ExhibitionShowcaseAnim';
import { IdeaDevelopmentAnim } from './activities/IdeaDevelopmentAnim';
import { InauguralCeremonyAnim } from './activities/InauguralCeremonyAnim';
import { LiveDemonstrationsAnim } from './activities/LiveDemonstrationsAnim';
import { PptPreparationAnim } from './activities/PptPreparationAnim';
import { IdeaSubmissionAnimation } from './IdeaSubmissionAnimation';
import { type ProgrammeActivityHandle } from './useProgrammeAnimation';

export interface ProgrammeActivityProps {
  stage: ProgrammeStage;
  tone: 'ivory' | 'navy';
  active: boolean;
  reducedMotion: boolean;
  onActivate?: (stageId: string) => void;
}

/**
 * Connected editorial activity card for PG-02.
 * Supports hover-triggered rewind & replay on desktop, tap-to-preview button
 * on touch/mobile, keyboard activation, stable readable typography, and
 * direct internal route links only where real routes exist.
 */
export function ProgrammeActivity({
  stage,
  tone,
  active,
  reducedMotion,
  onActivate,
}: ProgrammeActivityProps) {
  const animRef = useRef<ProgrammeActivityHandle>(null);
  const hoveredRef = useRef(false);
  const isDark = tone === 'navy';

  useEffect(() => {
    if (reducedMotion) {
      animRef.current?.settle();
    }
  }, [reducedMotion]);

  const handleEnter = useCallback(() => {
    onActivate?.(stage.id);
    if (reducedMotion || hoveredRef.current) return;
    hoveredRef.current = true;
    animRef.current?.rewindAndReplay();
  }, [onActivate, reducedMotion, stage.id]);

  const handleLeave = useCallback(() => {
    hoveredRef.current = false;
    animRef.current?.settle();
  }, []);

  const handlePreview = useCallback(() => {
    onActivate?.(stage.id);
    if (reducedMotion) {
      animRef.current?.settle();
      return;
    }
    animRef.current?.rewindAndReplay();
  }, [onActivate, reducedMotion, stage.id]);

  const renderAnim = () => {
    switch (stage.illustration) {
      case 'idea':
        return <IdeaDevelopmentAnim ref={animRef} reducedMotion={reducedMotion} />;
      case 'ppt':
        return <PptPreparationAnim ref={animRef} reducedMotion={reducedMotion} />;
      case 'submission':
        return <IdeaSubmissionAnimation ref={animRef} reducedMotion={reducedMotion} />;
      case 'inauguration':
        return <InauguralCeremonyAnim ref={animRef} reducedMotion={reducedMotion} />;
      case 'showcase':
        return <ExhibitionShowcaseAnim ref={animRef} reducedMotion={reducedMotion} />;
      case 'demos':
        return <LiveDemonstrationsAnim ref={animRef} reducedMotion={reducedMotion} />;
      case 'finale':
        return <ClosingCeremonyAnim ref={animRef} reducedMotion={reducedMotion} />;
    }
  };

  return (
    <article
      id={`programme-stage-${stage.id}`}
      data-programme-stage={stage.id}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={cn(
        'group relative flex flex-col justify-between gap-4 p-5 sm:p-6 border rounded-none transition-colors duration-200 min-w-0 scroll-mt-32',
        isDark
          ? cn(
              'border-ivory/18 bg-[#152242]/80 text-ivory hover:bg-[#1A294E]',
              active && 'border-orange/80 bg-[#1A294E]',
            )
          : cn(
              'border-navy/18 bg-white text-navy hover:bg-[#F3EFE5]',
              active && 'border-orange bg-[#F3EFE5]',
            ),
      )}
    >
      {/* Top orange active indicator rule */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-orange origin-left transition-transform duration-200',
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-focus-within:scale-x-100',
        )}
      />

      {/* Header row: index + category + preview button (for tap/keyboard replay) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              'font-mono text-[11px] font-bold type-tabular tracking-[0.12em]',
              isDark ? 'text-orange' : 'text-red',
            )}
          >
            {stage.index}
          </span>
          <span
            className={cn(
              'font-mono text-[10px] font-semibold uppercase tracking-[0.14em] px-1.5 py-0.5 border truncate',
              isDark
                ? 'border-ivory/22 text-ivory/82'
                : 'border-navy/20 text-navy/80',
            )}
          >
            {stage.category}
          </span>
        </div>

        <button
          type="button"
          onClick={handlePreview}
          aria-label={`Replay ${stage.title} preview animation`}
          title="Rewind and replay preview"
          className={cn(
            'inline-flex items-center gap-1 min-h-11 min-w-11 px-2 border rounded-none font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] cursor-pointer shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
            isDark
              ? 'border-ivory/22 bg-[#0E182E] text-ivory/85 hover:border-orange hover:text-orange'
              : 'border-navy/20 bg-ivory text-navy hover:border-navy hover:bg-orange',
          )}
        >
          <RotateCcw size={10} aria-hidden="true" />
          <span className="hidden sm:inline">Preview</span>
        </button>
      </div>

      {/* Lightweight GSAP-controlled illustration stage */}
      <div
        className={cn(
          'w-full border p-2.5 sm:p-3',
          isDark
            ? 'border-ivory/12 bg-[#0E182E]'
            : 'border-navy/10 bg-[#FAF7F0]',
        )}
      >
        {renderAnim()}
      </div>

      {/* Stable editorial copy */}
      <div className="flex flex-col gap-2 min-w-0 flex-1">
        <h4
          className={cn(
            'm-0 font-display font-bold text-[1.125rem] sm:text-[1.1875rem] leading-[1.2] tracking-[-0.02em]',
            isDark ? 'text-ivory' : 'text-navy',
          )}
        >
          {stage.title}
        </h4>
        <p
          className={cn(
            'm-0 font-sans text-[0.875rem] leading-[1.58]',
            isDark ? 'text-ivory/82' : 'text-slate-ink',
          )}
        >
          {stage.summary}
        </p>
        <p
          className={cn(
            'm-0 font-sans text-[0.8125rem] leading-[1.52]',
            isDark ? 'text-ivory/65' : 'text-slate-ink/85',
          )}
        >
          {stage.details}
        </p>
      </div>

      {/* Grounded metadata footer + optional working link (min-height aligns dividers across rows) */}
      <div
        className={cn(
          'pt-3 border-t flex flex-wrap items-center justify-between gap-2 min-h-[48px]',
          isDark ? 'border-ivory/14' : 'border-navy/12',
        )}
      >
        <div className="flex flex-col gap-0.5 min-w-0">
          <span
            className={cn(
              'font-mono text-[10px] font-semibold uppercase tracking-[0.1em]',
              isDark ? 'text-ivory/78' : 'text-navy/78',
            )}
          >
            {stage.modeOrVenue}
          </span>
          {stage.note && (
            <span
              className={cn(
                'font-mono text-[9.5px] uppercase tracking-[0.06em]',
                isDark ? 'text-orange/90' : 'text-red',
              )}
            >
              {stage.note}
            </span>
          )}
        </div>

        {stage.action && (
          <Link
            to={stage.action.to}
            className={cn(
              'inline-flex items-center gap-1 font-sans text-[0.8125rem] font-semibold no-underline border-b pb-0.5 shrink-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
              isDark
                ? 'text-orange border-orange/70 hover:text-ivory hover:border-ivory'
                : 'text-navy border-orange hover:text-red hover:border-red',
            )}
          >
            <span>{stage.action.label}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
