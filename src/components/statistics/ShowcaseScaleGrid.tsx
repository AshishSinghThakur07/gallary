import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { STATISTICS_CONTENT, type ExhibitionMetric } from '@/config/statistics';
import { EXHIBITION_CATEGORIES } from '@/config/categories';
import { ALL_PROJECTS } from '@/config/projects';
import { PROGRAMME_SESSIONS } from '@/config/programme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';
import { AnimatedCounter } from './AnimatedCounter';
import { AnimatedGauge } from './AnimatedGauge';
import { DigitalStopwatch } from './DigitalStopwatch';
import { RadialDial } from './RadialDial';
import { RollingDigits } from './RollingDigits';
import { SegmentedProgress } from './SegmentedProgress';
import { SevenSegmentDisplay } from './SevenSegmentDisplay';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CYCLE_DURATION_SECONDS = 5.5;

const SHORT_CATEGORY_LABELS: Record<string, string> = {
  science: 'SCI',
  technology: 'TECH',
  mathematics: 'MATH',
  'creative-arts': 'ARTS',
  environment: 'ENV',
  'culture-heritage': 'HER',
};

export interface ShowcaseScaleGridProps {
  /** Whether automatic metric cycling is enabled. */
  isAutoPlaying: boolean;
  /** Incremented by parent Replay control to re-run the active instrument animation. */
  replayCount: number;
  /** Callback invoked when user manually interacts so status UI stays truthful. */
  onManualChange?: () => void;
}

/**
 * Compact single-viewport interactive 12-column scientific instrument deck
 * for 03 / Showcase Scale.
 *
 * - All counts are derived from centralized configs (no invented statistics).
 * - Desktop layout fits comfortably alongside the section heading in one screen.
 * - Live auto-cycling pauses smoothly on hover, focus, manual pause, or reduced motion.
 */
export function ShowcaseScaleGrid({
  isAutoPlaying,
  replayCount,
  onManualChange,
}: ShowcaseScaleGridProps) {
  const prefersReducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const stageBodyRef = useRef<HTMLDivElement>(null);
  const zoneDetailRef = useRef<HTMLDivElement>(null);

  const [isInView, setIsInView] = useState(prefersReducedMotion);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [runNonce, setRunNonce] = useState(0);

  // Derived zone coverage & breakdown straight from centralized configs
  const { zones, totalZonesCount, coveredZonesCount, maxZoneCount } = useMemo(() => {
    const counts = new Map<string, number>();
    EXHIBITION_CATEGORIES.forEach((cat) => counts.set(cat.id, 0));
    ALL_PROJECTS.forEach((proj) => {
      counts.set(proj.categoryId, (counts.get(proj.categoryId) ?? 0) + 1);
    });

    const mapped = EXHIBITION_CATEGORIES.map((cat, idx) => {
      const count = counts.get(cat.id) ?? 0;
      return {
        id: cat.id,
        index: cat.index,
        title: cat.title,
        shortLabel: SHORT_CATEGORY_LABELS[cat.id] ?? cat.title.slice(0, 4).toUpperCase(),
        caption: cat.media.caption,
        count,
        to: cat.to,
        isDefaultHighlight: idx === 1,
      };
    });

    const covered = mapped.filter((z) => z.count > 0).length;

    return {
      zones: mapped,
      totalZonesCount: EXHIBITION_CATEGORIES.length,
      coveredZonesCount: covered,
      maxZoneCount: Math.max(1, ...mapped.map((z) => z.count)),
    };
  }, []);

  const [activeZoneId, setActiveZoneId] = useState<string>(
    () => EXHIBITION_CATEGORIES[0]?.id ?? 'science',
  );

  // Unified 6-metric list combining STATISTICS_CONTENT with live config counts
  const metrics: ExhibitionMetric[] = useMemo(() => {
    const { featured, secondary, supporting } = STATISTICS_CONTENT;
    const zonesMetric = supporting[0];
    const classesMetric = supporting[1];
    const stallsMetric = supporting[2];

    const programmeMetric: ExhibitionMetric = {
      id: 'programme-chapters',
      index: '06',
      value: PROGRAMME_SESSIONS.length,
      label: 'Programme Chapters',
      shortLabel: 'Chapters',
      instrumentTag: 'Event Flow',
      instrument: 'sequence',
      description:
        'Configured sequence of segments from opening welcome through the closing finale.',
      ctaLabel: 'View Programme',
      ctaTo: '/programme',
      status: 'confirmed',
    };

    return [
      featured,
      secondary,
      { ...zonesMetric, value: totalZonesCount },
      classesMetric,
      stallsMetric,
      programmeMetric,
    ];
  }, [totalZonesCount]);

  const activeMetric = metrics[activeIndex] ?? metrics[0];
  const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0];
  const stallsSegments = 14;
  const stallsPerSegment = Math.max(1, Math.round(STATISTICS_CONTENT.supporting[2].value / stallsSegments));

  // Trigger initial entrance once on viewport arrival
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;

      if (prefersReducedMotion) {
        setIsInView(true);
        return;
      }

      const cells = grid.querySelectorAll<HTMLElement>('[data-deck-reveal]');
      const bars = grid.querySelectorAll<HTMLElement>('[data-zone-bar]');

      gsap.set(cells, { opacity: 0, y: 16 });
      gsap.set(bars, { scaleY: 0, transformOrigin: 'bottom center' });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: 'top 84%',
          once: true,
        },
      });

      tl.to(
        cells,
        {
          opacity: 1,
          y: 0,
          duration: 0.56,
          stagger: 0.06,
          ease: GSAP_EASE.content,
          clearProps: 'transform,opacity',
        },
        0,
      );

      tl.to(
        bars,
        {
          scaleY: 1,
          duration: 0.68,
          stagger: 0.055,
          ease: GSAP_EASE.entrance,
          clearProps: 'transform',
        },
        0.18,
      );

      tl.call(() => setIsInView(true), [], 0.1);
    },
    { scope: gridRef, dependencies: [prefersReducedMotion] },
  );

  // Subtle cross-fade slide whenever active metric changes or replays
  useGSAP(
    () => {
      const stage = stageBodyRef.current;
      if (!stage || prefersReducedMotion || !isInView) return;

      gsap.fromTo(
        stage,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: GSAP_EASE.content,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: gridRef, dependencies: [activeIndex, replayCount, runNonce, isInView, prefersReducedMotion] },
  );

  // Subtle micro-transition when active zone changes
  useGSAP(
    () => {
      const el = zoneDetailRef.current;
      if (!el || prefersReducedMotion || !isInView) return;

      gsap.fromTo(
        el,
        { opacity: 0.45, y: 4 },
        {
          opacity: 1,
          y: 0,
          duration: 0.24,
          ease: GSAP_EASE.content,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: gridRef, dependencies: [activeZoneId, isInView, prefersReducedMotion] },
  );

  // Synchronized auto-cycle progress bar + metric advance
  const cyclePaused = isPointerPaused || isFocusPaused || !isAutoPlaying || !isInView || prefersReducedMotion;

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    if (cyclePaused) {
      gsap.killTweensOf(bar);
      return;
    }

    gsap.killTweensOf(bar);
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
    const tween = gsap.to(bar, {
      scaleX: 1,
      duration: CYCLE_DURATION_SECONDS,
      ease: 'none',
      onComplete: () => {
        setActiveIndex((prev) => (prev + 1) % metrics.length);
      },
    });

    return () => {
      tween.kill();
    };
  }, [activeIndex, replayCount, runNonce, cyclePaused, metrics.length]);

  // Reset bar cleanly when replayCount increments
  useEffect(() => {
    if (replayCount > 0 && progressRef.current) {
      gsap.set(progressRef.current, { scaleX: 0, transformOrigin: 'left center' });
    }
  }, [replayCount]);

  const selectMetric = useCallback(
    (index: number) => {
      const next = ((index % metrics.length) + metrics.length) % metrics.length;
      setActiveIndex(next);
      setRunNonce((n) => n + 1);
      if (progressRef.current) {
        gsap.set(progressRef.current, { scaleX: 0, transformOrigin: 'left center' });
      }
      onManualChange?.();
    },
    [metrics.length, onManualChange],
  );

  const handleTileKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        selectMetric(idx + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        selectMetric(idx - 1);
      }
    },
    [selectMetric],
  );

  const renderInstrument = () => {
    const instanceKey = `${activeMetric.id}-${replayCount}-${runNonce}`;

    switch (activeMetric.instrument) {
      case 'seven-segment':
        return (
          <div className="flex flex-col items-center justify-center gap-2.5 w-full">
            <SevenSegmentDisplay
              key={instanceKey}
              value={activeMetric.value}
              minDigits={3}
              tone="navy"
              digitClassName="h-[4rem] sm:h-[4.75rem] xl:h-[5.75rem] w-auto"
              active={isInView}
              ariaLabel={`${activeMetric.value} ${activeMetric.label}`}
            />
            <div className="flex items-center gap-3 type-label text-[0.625rem] text-slate-ink tracking-[0.16em]">
              <span>SCALE 000–200</span>
              <span aria-hidden="true" className="h-px w-5 bg-orange" />
              <span className="type-tabular text-navy">
                REF. EX-{String(activeMetric.value).padStart(3, '0')}
              </span>
            </div>
          </div>
        );

      case 'odometer':
        return (
          <div className="flex flex-col items-center justify-center gap-2.5 w-full">
            <RollingDigits
              key={instanceKey}
              value={activeMetric.value}
              cycles={0}
              active={isInView}
              digitClassName="text-[clamp(3.25rem,2.6rem+2.6vw,5.5rem)]"
              ariaLabel={`${activeMetric.value} ${activeMetric.label}`}
            />
            <div className="flex items-center gap-2.5 type-label text-[0.625rem] text-slate-ink tracking-[0.16em]">
              <span className="h-px w-6 bg-orange" aria-hidden="true" />
              <span>ACTIVE STUDENT MAKERS</span>
              <span className="h-px w-6 bg-orange" aria-hidden="true" />
            </div>
          </div>
        );

      case 'gauge':
        return (
          <AnimatedGauge
            key={instanceKey}
            value={totalZonesCount}
            max={totalZonesCount}
            unitLabel="Active Zones"
            tickCount={12}
            active={isInView}
            ariaLabel={`${totalZonesCount} of ${totalZonesCount} themed zones active`}
            className="max-w-[200px] xl:max-w-[236px] mx-auto"
          />
        );

      case 'dial':
        return (
          <div className="scale-[0.88] xl:scale-100 origin-center flex items-center justify-center">
            <RadialDial
              key={instanceKey}
              tickCount={activeMetric.value}
              value={activeMetric.value}
              unitLabel="CLASSES"
              accentTickIndex={0}
              active={isInView}
              ariaLabel={`${activeMetric.value} ${activeMetric.label}`}
            />
          </div>
        );

      case 'segments':
        return (
          <SegmentedProgress
            key={instanceKey}
            value={activeMetric.value}
            filledSegments={stallsSegments}
            totalSegments={stallsSegments}
            scaleNote={`1 seg = ${stallsPerSegment} stalls`}
            active={isInView}
            ariaLabel={`${activeMetric.value} ${activeMetric.label}`}
            className="max-w-[320px] mx-auto gap-3.5"
          />
        );

      case 'sequence':
        return (
          <DigitalStopwatch
            key={instanceKey}
            value={activeMetric.value}
            maxUnits={activeMetric.value}
            unitLabel="CHAPTERS"
            statusText="Timings soon"
            active={isInView}
            ariaLabel={`${activeMetric.value} configured programme chapters`}
            className="max-w-[280px] mx-auto border-navy/15 bg-ivory/40 py-3.5 gap-3"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div
      ref={gridRef}
      className="editorial-grid items-stretch gap-y-4 lg:gap-y-0 mt-4 xl:mt-5"
      onMouseEnter={() => setIsPointerPaused(true)}
      onMouseLeave={() => setIsPointerPaused(false)}
      onFocusCapture={() => setIsFocusPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusPaused(false);
        }
      }}
    >
      {/* ================================================================
          LEFT (5 cols): LIVE INTERACTIVE INSTRUMENT SPOTLIGHT
          ================================================================ */}
      <article
        data-deck-reveal
        aria-live="polite"
        aria-atomic="false"
        className="col-span-4 md:col-span-8 lg:col-span-5 bg-white border border-navy/20 rounded-none flex flex-col justify-between min-w-0 relative overflow-hidden"
      >
        {/* Top instrument status rail */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b border-ivory-rule">
          <div className="inline-flex items-center gap-2.5 min-w-0">
            <span className="type-label type-tabular text-red font-bold">
              {activeMetric.index} / {String(metrics.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="h-px w-4 bg-navy/25" />
            <span className="type-label text-slate-ink truncate text-[0.6875rem]">
              {activeMetric.instrumentTag ?? 'Instrument'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 type-label text-[0.625rem] text-navy shrink-0">
            <span
              aria-hidden="true"
              className={cn(
                'inline-block w-1.5 h-1.5 rounded-full transition-colors duration-200',
                cyclePaused ? 'bg-navy/30' : 'bg-orange animate-pulse',
              )}
            />
            <span>{cyclePaused ? 'PAUSED' : 'LIVE'}</span>
          </span>
        </div>

        {/* Dynamic animated instrument stage (fixed min-height prevents CLS) */}
        <div
          ref={stageBodyRef}
          className="flex-1 flex flex-col justify-between gap-3 px-4 sm:px-6 py-4 xl:py-5 min-w-0"
        >
          <div className="flex items-center justify-center min-h-[156px] xl:min-h-[184px]">
            {renderInstrument()}
          </div>

          <div className="flex flex-col gap-1.5 pt-2.5 border-t border-ivory-rule">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="m-0 font-display font-bold text-navy text-[1.125rem] xl:text-[1.375rem] leading-tight tracking-[-0.02em]">
                {activeMetric.label}
              </h3>

              {activeMetric.ctaTo && activeMetric.ctaLabel && (
                <Link
                  to={activeMetric.ctaTo}
                  className="group inline-flex items-center gap-1 type-label text-navy hover:text-red no-underline whitespace-nowrap shrink-0 transition-colors duration-200"
                >
                  <span>{activeMetric.ctaLabel}</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            {activeMetric.description && (
              <p className="text-[0.875rem] text-slate-ink leading-relaxed max-w-[46ch] line-clamp-2">
                {activeMetric.description}
              </p>
            )}
          </div>
        </div>

        {/* Bottom navigation bar + synchronized cycle progress rail */}
        <div className="relative flex items-center justify-between gap-3 px-4 sm:px-5 py-2 border-t border-ivory-rule bg-ivory/40">
          {/* Smooth auto-cycle fill line */}
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute left-0 top-0 h-[2px] w-full bg-orange origin-left scale-x-0 pointer-events-none"
          />

          <span className="type-label text-slate-ink text-[0.625rem] tracking-[0.14em]">
            {activeIndex + 1 === metrics.length ? 'NEXT: LOOP 01' : `UP NEXT: ${metrics[activeIndex + 1]?.shortLabel ?? metrics[activeIndex + 1]?.label}`}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => selectMetric(activeIndex - 1)}
              aria-label="Previous metric"
              className="w-8 h-8 inline-flex items-center justify-center border border-navy/25 bg-white text-navy hover:bg-navy hover:text-ivory transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => selectMetric(activeIndex + 1)}
              aria-label="Next metric"
              className="w-8 h-8 inline-flex items-center justify-center border border-navy/25 bg-white text-navy hover:bg-navy hover:text-ivory transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
            >
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>

      {/* ================================================================
          RIGHT (7 cols): 6-TILE SELECTOR MATRIX + INTERACTIVE ZONE BARS
          ================================================================ */}
      <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col justify-between gap-3.5 xl:gap-4 min-w-0">
        {/* TOP: 6 Interactive Metric Selector Tiles (3 × 2 on tablet/desktop) */}
        <div
          data-deck-reveal
          role="group"
          aria-label="Select exhibition metric to inspect"
          className="grid grid-cols-2 sm:grid-cols-3 border-t border-l border-navy/20 bg-ivory"
        >
          {metrics.map((metric, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={metric.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectMetric(idx)}
                onKeyDown={(e) => handleTileKeyDown(e, idx)}
                className={cn(
                  'group relative text-left flex flex-col justify-between gap-2 xl:gap-2.5 p-3.5 xl:p-4 border-r border-b border-navy/20 rounded-none cursor-pointer min-w-0',
                  'transition-colors duration-200 ease-[var(--ease-standard)]',
                  'focus-visible:outline-2 focus-visible:outline-orange focus-visible:-outline-offset-2 focus-visible:z-10',
                  isActive
                    ? 'bg-navy text-ivory'
                    : 'bg-ivory hover:bg-white text-navy',
                )}
              >
                {/* Top row: index + indicator */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={cn(
                      'type-label type-tabular text-[0.6875rem] font-bold',
                      isActive ? 'text-orange' : 'text-red',
                    )}
                  >
                    {metric.index}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'inline-block w-1.5 h-1.5 rounded-full transition-transform duration-200',
                      isActive
                        ? 'bg-orange scale-110'
                        : 'bg-navy/20 group-hover:bg-orange/70',
                    )}
                  />
                </div>

                {/* Live tabular numeral */}
                <div
                  className={cn(
                    'font-display font-bold type-tabular leading-none tracking-[-0.04em] text-[clamp(1.75rem,1.4rem+1.25vw,2.625rem)]',
                    isActive ? 'text-ivory' : 'text-navy',
                  )}
                >
                  <AnimatedCounter
                    value={metric.value}
                    duration={0.95}
                    delay={idx * 0.05}
                  />
                </div>

                {/* Label (wraps cleanly on narrow mobile, no awkward truncation) */}
                <span
                  className={cn(
                    'font-sans font-semibold text-[0.8125rem] xl:text-[0.875rem] leading-tight w-full',
                    isActive ? 'text-ivory/85' : 'text-slate-ink group-hover:text-navy',
                  )}
                >
                  {metric.label}
                </span>

                {/* Active accent bar */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-[3px] bg-orange origin-left transition-transform duration-300 ease-[var(--ease-editorial)]',
                    isActive ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* BOTTOM: Interactive Zone Coverage Breakdown */}
        <div
          data-deck-reveal
          className="border border-navy/20 bg-white px-4 sm:px-5 py-3 xl:py-3.5 flex flex-col justify-between gap-2.5 xl:gap-3 min-w-0 flex-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-ivory-rule">
            <div className="inline-flex items-center gap-2">
              <span className="type-label text-navy font-bold text-[0.6875rem]">
                Zone Breakdown
              </span>
              <span aria-hidden="true" className="hidden sm:inline-block h-px w-4 bg-navy/25" />
              <span className="hidden sm:inline type-label text-slate-ink text-[0.625rem]">
                Click or hover a zone
              </span>
            </div>
            <span className="type-label type-tabular text-navy text-[0.625rem] bg-ivory border border-ivory-rule px-2 py-0.5">
              {coveredZonesCount}/{totalZonesCount} ZONES · {ALL_PROJECTS.length} SPOTLIGHTS
            </span>
          </div>

          {/* 6 Interactive Zone Columns */}
          <div
            role="group"
            aria-label="Exhibition zones distribution"
            className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-[64px] sm:h-[72px] xl:h-[88px] pt-1 border-b border-navy/25"
          >
            {zones.map((zone) => {
              const isSelected = zone.id === activeZone?.id;
              const pct = Math.max(24, (zone.count / maxZoneCount) * 100);
              return (
                <button
                  key={zone.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveZoneId(zone.id)}
                  onMouseEnter={() => setActiveZoneId(zone.id)}
                  onFocus={() => setActiveZoneId(zone.id)}
                  title={`${zone.title}: ${zone.count} published spotlight`}
                  className="group flex flex-col items-center justify-end gap-1.5 h-full min-w-0 cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <span
                    className={cn(
                      'type-label type-tabular text-[0.625rem] leading-none transition-colors duration-150',
                      isSelected ? 'text-red font-bold' : 'text-slate-ink group-hover:text-navy',
                    )}
                  >
                    {String(zone.count).padStart(2, '0')}
                  </span>
                  <div className="relative w-full max-w-[44px] flex-1 flex items-end">
                    <span
                      data-zone-bar
                      className={cn(
                        'block w-full rounded-none origin-bottom transition-all duration-200',
                        isSelected
                          ? 'bg-orange scale-y-[1.04]'
                          : 'bg-navy group-hover:bg-navy/75',
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Short zone labels */}
          <div className="grid grid-cols-6 gap-2 sm:gap-3 -mt-2">
            {zones.map((zone) => {
              const isSelected = zone.id === activeZone?.id;
              return (
                <span
                  key={`lbl-${zone.id}`}
                  className={cn(
                    'type-label text-[0.625rem] text-center truncate transition-colors duration-150',
                    isSelected ? 'text-navy font-bold' : 'text-slate-ink',
                  )}
                >
                  {zone.shortLabel}
                </span>
              );
            })}
          </div>

          {/* Live selected zone detail bar */}
          {activeZone && (
            <div
              ref={zoneDetailRef}
              className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 pt-2 border-t border-ivory-rule"
            >
              <div className="min-w-0 flex-1 flex items-baseline gap-x-2.5 gap-y-0.5 flex-wrap sm:flex-nowrap">
                <span className="type-label type-tabular text-red text-[0.6875rem] font-bold shrink-0">
                  Z{activeZone.index}
                </span>
                <span className="font-display font-semibold text-navy text-[0.9375rem] shrink-0">
                  {activeZone.title}
                </span>
                <span
                  title={activeZone.caption}
                  className="text-[0.8125rem] text-slate-ink leading-snug sm:truncate min-w-0"
                >
                  {activeZone.caption}
                </span>
              </div>

              <Link
                to={activeZone.to}
                className="group inline-flex items-center gap-1 type-label text-navy hover:text-red no-underline shrink-0 whitespace-nowrap transition-colors duration-200"
              >
                <span>Explore Zone</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
