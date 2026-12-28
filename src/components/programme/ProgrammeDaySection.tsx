import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Info } from 'lucide-react';
import { Container, PaperTexture } from '@/components';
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
  const unconfiguredActions = config.actions.filter((a) => !a.href);
  const activeActions = config.actions.filter((a) => Boolean(a.href));

  const heroScene = (
    <Suspense
      fallback={
        <div
          className={cn(
            'flex items-center justify-center w-full aspect-[16/10] border font-mono text-[11px] uppercase tracking-[0.12em]',
            isDark
              ? 'bg-[#0D1629] border-ivory/20 text-ivory/65'
              : 'bg-[#EFEAE0] border-navy/20 text-slate-ink',
          )}
        >
          Loading {config.label} miniature…
        </div>
      }
    >
      {config.id === 'day-01' ? (
        <LazyDigitalWorkspace reducedMotion={reducedMotion} />
      ) : (
        <LazyExhibitionArena reducedMotion={reducedMotion} />
      )}
    </Suspense>
  );

  return (
    <div
      id={`programme-${config.id}`}
      data-surface={config.surface}
      data-programme-day={config.id}
      className={cn(
        'relative w-full overflow-x-clip py-14 sm:py-20 scroll-mt-28',
        isDark ? 'bg-navy text-ivory' : 'bg-ivory text-navy',
      )}
    >
      <PaperTexture tone={isDark ? 'dark' : 'light'} />

      <Container className="relative z-[1]">
        {/* Alternating Split-Screen Hero Composition */}
        <div
          className={cn(
            'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center',
          )}
        >
          {/* Copy Column */}
          <div
            className={cn(
              'lg:col-span-5 flex flex-col gap-4 sm:gap-5 min-w-0',
              isDark ? 'lg:order-2' : 'lg:order-1',
            )}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={cn(
                  'font-mono text-[11px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 border',
                  isDark
                    ? 'border-orange bg-orange text-navy'
                    : 'border-navy bg-navy text-ivory',
                )}
              >
                {config.label}
              </span>
              <span
                className={cn(
                  'font-mono text-[11px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 border',
                  isDark
                    ? 'border-ivory/25 text-orange'
                    : 'border-navy/25 text-red',
                )}
              >
                {config.modeLabel}
              </span>
            </div>

            <h3
              className={cn(
                'm-0 font-display font-bold tracking-[-0.04em] leading-[0.98] text-[clamp(2.35rem,1.9rem+2.2vw,3.8rem)]',
                isDark ? 'text-ivory' : 'text-navy',
              )}
            >
              {config.themeLine1}{' '}
              <span
                className={cn(
                  'type-editorial-italic font-normal tracking-[-0.02em]',
                  isDark ? 'text-orange' : 'text-red',
                )}
              >
                {config.themeEmphasis}
              </span>
            </h3>

            <p
              className={cn(
                'm-0 font-sans text-[0.98rem] sm:text-[1.0625rem] leading-[1.62] max-w-[44ch]',
                isDark ? 'text-ivory/86' : 'text-slate-ink',
              )}
            >
              {config.description}
            </p>

            {/* Status line */}
            <div
              className={cn(
                'flex items-start gap-2 pt-3 border-t text-[0.8125rem]',
                isDark
                  ? 'border-ivory/16 text-ivory/75'
                  : 'border-navy/16 text-slate-ink',
              )}
            >
              <Clock
                size={14}
                className={cn('mt-0.5 shrink-0', isDark ? 'text-orange' : 'text-red')}
                aria-hidden="true"
              />
              <span>{config.statusNote}</span>
            </div>

            {/* Real working actions (only rendered as links when href exists) */}
            {activeActions.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {activeActions.map((act) => (
                  <Link
                    key={act.id}
                    to={act.href!}
                    className={cn(
                      'inline-flex items-center gap-2 min-h-[42px] px-4 py-2 font-sans text-[0.875rem] font-semibold no-underline border transition-colors rounded-none focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                      act.variant === 'primary'
                        ? 'bg-orange border-orange text-navy hover:bg-[#E67700]'
                        : isDark
                          ? 'bg-transparent border-ivory/30 text-ivory hover:border-orange hover:text-orange'
                          : 'bg-white border-navy/25 text-navy hover:border-navy hover:bg-ivory',
                    )}
                  >
                    <span>{act.label}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}

            {/* Honest awaiting-confirmation block for unconfigured Day 01 links */}
            {unconfiguredActions.length > 0 && (
              <div
                role="status"
                className={cn(
                  'flex flex-col gap-2 p-3.5 border mt-1',
                  isDark
                    ? 'border-ivory/18 bg-[#0D1629]/75 text-ivory/82'
                    : 'border-navy/18 bg-white/80 text-slate-ink',
                )}
              >
                <div className="flex items-start gap-2">
                  <Info
                    size={14}
                    className="mt-0.5 text-orange shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1">
                    <span
                      className={cn(
                        'font-mono text-[10px] font-bold uppercase tracking-[0.12em]',
                        isDark ? 'text-orange' : 'text-navy',
                      )}
                    >
                      Participation Links Awaiting Confirmation
                    </span>
                    <p className="m-0 text-[0.8125rem] leading-snug">
                      Official URLs for{' '}
                      {unconfiguredActions.map((a) => a.label).join(', ')} will be
                      enabled here once released — no live portal is connected yet.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3D Hero Miniature Column */}
          <div
            className={cn(
              'lg:col-span-7 min-w-0',
              isDark ? 'lg:order-1' : 'lg:order-2',
            )}
          >
            {heroScene}
            {config.disclaimerNote && (
              <p
                className={cn(
                  'm-0 pt-2.5 font-mono text-[10px] uppercase tracking-[0.06em] leading-relaxed',
                  isDark ? 'text-ivory/60' : 'text-slate-ink',
                )}
              >
                {config.disclaimerNote}
              </p>
            )}
          </div>
        </div>

        {/* Connected Activity Stages Grid */}
        <div
          className={cn(
            'mt-10 sm:mt-12 grid grid-cols-1 gap-4 sm:gap-5',
            config.stages.length === 3
              ? 'md:grid-cols-3'
              : 'md:grid-cols-2 xl:grid-cols-4',
          )}
        >
          {config.stages.map((stage) => (
            <ProgrammeActivity
              key={stage.id}
              stage={stage}
              tone={config.surface}
              active={activeStageId === stage.id}
              reducedMotion={reducedMotion}
              onActivate={onActivateStage}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}
