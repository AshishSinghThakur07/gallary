import { StaticArenaFallback, StaticWorkspaceFallback } from './ProgrammePosters';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { lazy } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EVENT } from '@/config/event';
import type { ProgrammeDayConfig } from '@/config/programme';
import { cn } from '@/lib/cn';
import { ProgrammeActivity } from './ProgrammeActivity';

const LazyDigitalWorkspace = lazy(() =>
  import('./DigitalWorkspaceScene').then((m) => ({ default: m.DigitalWorkspaceScene })),
);
const LazyExhibitionArena = lazy(() =>
  import('./ExhibitionArenaScene').then((m) => ({ default: m.ExhibitionArenaScene })),
);

export interface ProgrammeDaySectionProps {
  config: ProgrammeDayConfig;
  activeStageId: string | null;
  reducedMotion: boolean;
  onActivateStage: (stageId: string) => void;
}

/**
 * Editorial split-screen Day section for PG-02.
 * - Day 01 (Warm Ivory): Copy LEFT / 3D Digital Workspace RIGHT + 3 connected panels.
 * - Day 02 (Deep Navy):  3D Exhibition Arena LEFT / Copy RIGHT + 4 connected panels.
 * - Mobile order strictly stacks heading -> 3D hero scene -> connected activity panels.
 */
export function ProgrammeDaySection({
  config,
  activeStageId,
  reducedMotion,
  onActivateStage,
}: ProgrammeDaySectionProps) {
  const isDark = config.surface === 'navy';
  const activeActions = config.actions.filter((a) => Boolean(a.href));

  const heroScene = (
    <DeferredScene
      className="w-full"
      fallback={
        <div className="aspect-[16/10] overflow-hidden border border-navy/20">
          {isDark ? <StaticArenaFallback /> : <StaticWorkspaceFallback />}
        </div>
      }
    >
      {config.id === 'day-01' ? (
        <LazyDigitalWorkspace reducedMotion={reducedMotion} />
      ) : (
        <LazyExhibitionArena reducedMotion={reducedMotion} />
      )}
    </DeferredScene>
  );

  return (
    <section data-surface={isDark ? 'navy' : 'ivory'} data-programme-day={config.id}
      className={cn('min-w-0 h-full p-4 sm:p-7 lg:p-9', isDark ? 'bg-navy text-ivory' : 'bg-white text-navy')}>
      <span className={cn('type-label', isDark ? 'text-orange' : 'text-red')}>{config.label} / {config.modeLabel}</span>
      <h3 className="mt-3 font-display font-semibold tracking-tight text-3xl md:text-4xl">
        {config.themeLine1} <em className="type-editorial-italic">{config.themeEmphasis}</em>
      </h3>
      <p className="my-3">{config.description}</p>
      {isDark ? <p className="font-semibold mb-5">{EVENT.venue}</p> :
        <p className="mb-5 text-sm font-semibold">{EVENT.submissionDeadlineIST
          ? 'Submit by ' + EVENT.submissionDeadlineIST + ' IST' : 'Submission deadline pending'}</p>}
      {heroScene}
      <div className="mt-5">
        {config.stages.map(stage => (
          <ProgrammeActivity key={stage.id} stage={stage} tone={config.surface}
            active={activeStageId === stage.id} reducedMotion={reducedMotion} onActivate={onActivateStage} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {activeActions.map(action => (
          <Link key={action.id} to={action.href!}
            className="inline-flex gap-1 items-center min-h-11 text-inherit text-sm underline underline-offset-4 font-semibold">
            {action.label} <ArrowRight size={14} aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  );
}
