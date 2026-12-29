import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, RotateCcw } from 'lucide-react';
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
    <details id={'programme-stage-' + stage.id} data-programme-stage={stage.id}
      onToggle={e => { if (e.currentTarget.open) handlePreview(); }}
      className={cn('group border-t', isDark ? 'border-ivory/25' : 'border-navy/20')}>
      <summary className="flex items-center gap-3 py-4 cursor-pointer list-none min-h-16">
        <span className={cn('type-label shrink-0', isDark ? 'text-orange' : 'text-red')}>
          {stage.timeIST ? stage.timeIST + ' IST' : stage.index}
        </span>
        <span className="flex-1 font-display text-lg leading-tight font-semibold">{stage.title}</span>
        <ChevronDown className="group-open:rotate-180 shrink-0" aria-hidden size={18} />
      </summary>
      <div className="pb-5 text-sm leading-relaxed">
        <p className="font-semibold">{stage.modeOrVenue}</p>
        <p className="my-2">{stage.summary}</p>
        <p>{stage.details}</p>
        <div className="my-3" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>{renderAnim()}</div>
        <div className="flex flex-wrap justify-between items-center gap-2">
          {!reducedMotion && <button type="button" onClick={handlePreview}
            className="inline-flex min-h-11 gap-2 items-center border border-current px-3 cursor-pointer"
            aria-label={'Replay ' + stage.title} data-active={active}>
            <RotateCcw size={15} aria-hidden />Replay
          </button>}
          {stage.action && <Link className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4 text-inherit" to={stage.action.to}>
            {stage.action.label}<ArrowUpRight size={15} aria-hidden />
          </Link>}
        </div>
      </div>
    </details>
  );
}
