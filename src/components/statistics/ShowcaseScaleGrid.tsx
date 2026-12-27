import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { STATISTICS_CONTENT, type ExhibitionMetric } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import {
  CompactFlipCounter,
  CompactOdometer,
  CompactSegmentedBar,
  CompactSegmentReadout,
  CompactZoneSegments,
  type TileVisualHandle,
} from './ImpactTileVisuals';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ShowcaseScaleGridProps {
  /** Incremented by parent Replay control to trigger all five animations together. */
  replayCount?: number;
}

/**
 * Compact 6-column interactive Exhibition Impact Report grid.
 *
 * Desktop layout:
 *   Row 1: 01 (2 cols) + 02 (2 cols) + 03 (2 cols) = 6 cols
 *   Row 2: 04 (3 cols) + 05 (3 cols) = 6 cols
 * Tablet / Mobile:
 *   Compact 2-column grid with tile 05 spanning full width on small screens.
 *
 * Hovering or focusing anywhere inside a tile triggers its dedicated animation;
 * leaving settles deterministically to the exact verified value (never stuck mid-shuffle).
 */
export function ShowcaseScaleGrid({ replayCount = 0 }: ShowcaseScaleGridProps) {
  const prefersReducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const visualRefs = useRef<(TileVisualHandle | null)[]>([]);
  const playedEntranceRef = useRef(false);

  const metrics: ExhibitionMetric[] = useMemo(() => {
    const { featured, secondary, supporting } = STATISTICS_CONTENT;
    return [featured, secondary, ...supporting];
  }, []);

  // One-shot staggered entrance animation on viewport arrival
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid || prefersReducedMotion || playedEntranceRef.current) return;

      const tiles = grid.querySelectorAll<HTMLElement>('[data-impact-tile]');
      gsap.set(tiles, { opacity: 0, y: 12 });

      gsap.to(tiles, {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.065,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            playedEntranceRef.current = true;
            visualRefs.current.forEach((h, i) => {
              if (!h) return;
              gsap.delayedCall(i * 0.06, () => h.play());
            });
          },
        },
      });
    },
    { scope: gridRef, dependencies: [prefersReducedMotion] },
  );

  // Trigger all five together whenever parent Replay increments
  useEffect(() => {
    if (replayCount === 0 || prefersReducedMotion) return;
    visualRefs.current.forEach((h, i) => {
      if (!h) return;
      gsap.delayedCall(i * 0.045, () => h.play());
    });
  }, [replayCount, prefersReducedMotion]);

  const handleEnter = useCallback(
    (idx: number) => {
      if (prefersReducedMotion) return;
      visualRefs.current[idx]?.play();
    },
    [prefersReducedMotion],
  );

  const handleLeave = useCallback((idx: number) => {
    visualRefs.current[idx]?.settle();
  }, []);

  const renderVisual = (metric: ExhibitionMetric, idx: number) => {
    const setRef = (el: TileVisualHandle | null) => {
      visualRefs.current[idx] = el;
    };

    switch (metric.instrument) {
      case 'seven-segment':
        return (
          <CompactSegmentReadout
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'odometer':
        return (
          <CompactOdometer
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'zone-segments':
        return (
          <CompactZoneSegments
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'flip-counter':
        return (
          <CompactFlipCounter
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'segments':
      default:
        return (
          <CompactSegmentedBar
            ref={setRef}
            value={metric.value}
            perSegment={3}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
    }
  };

  const getSpanClass = (idx: number) => {
    if (idx < 3) {
      return 'col-span-1 sm:col-span-1 lg:col-span-2';
    }
    if (idx === 4) {
      // Final tile fills tablet/small row cleanly; half width on desktop
      return 'col-span-1 sm:col-span-2 lg:col-span-3';
    }
    return 'col-span-1 sm:col-span-1 lg:col-span-3';
  };

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 border-t border-l border-navy/20"
    >
      {metrics.map((metric, idx) => (
        <article
          key={metric.id}
          data-impact-tile
          onMouseEnter={() => handleEnter(idx)}
          onMouseLeave={() => handleLeave(idx)}
          onFocusCapture={() => handleEnter(idx)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              handleLeave(idx);
            }
          }}
          className={cn(
            'group relative flex flex-col justify-between gap-4 min-w-0 min-h-[192px] lg:min-h-[208px] p-4 sm:p-5 lg:p-6',
            'border-r border-b border-navy/20 rounded-none',
            idx % 2 === 0 ? 'bg-ivory' : 'bg-white',
            'hover:bg-[#F3EFE5] focus-within:bg-[#F3EFE5] transition-colors duration-200',
            getSpanClass(idx),
          )}
        >
          {/* Thin top orange reveal accent bar on active hover/focus */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-orange origin-left scale-x-0 group-hover:scale-x-100 group-focus-within:scale-x-100 transition-transform duration-300"
          />

          {/* Screen-reader static verified equivalent */}
          <span className="sr-only">
            {metric.value} {metric.label}. {metric.description}
          </span>

          {/* Top compact index row + mobile tap-to-replay icon */}
          <div className="flex items-center justify-between gap-2">
            <span className="type-label type-tabular text-[0.6875rem] font-bold text-red tracking-[0.12em]">
              {metric.index}
            </span>
            <button
              type="button"
              onClick={() => handleEnter(idx)}
              aria-label={`Replay ${metric.label} animation`}
              title="Replay animation"
              className="sm:hidden inline-flex items-center justify-center w-8 h-8 border border-navy/15 bg-white text-navy rounded-[2px] cursor-pointer"
            >
              <RotateCcw size={12} aria-hidden="true" />
            </button>
          </div>

          {/* Distinctive Interactive Engineering Visualization */}
          <div className="flex-1 flex items-center py-1 min-w-0">
            {renderVisual(metric, idx)}
          </div>

          {/* Compact Title, 2-Line Description & Direct Navigation Link */}
          <div className="flex flex-col gap-1.5 pt-2.5 border-t border-navy/10">
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="m-0 font-display font-bold text-navy text-[1.0625rem] lg:text-[1.125rem] leading-tight tracking-[-0.02em]">
                {metric.label}
              </h4>
              {metric.ctaTo && metric.ctaLabel && (
                <Link
                  to={metric.ctaTo}
                  className="inline-flex items-center gap-1 type-label text-[0.6875rem] text-navy hover:text-red no-underline whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <span>{metric.ctaLabel}</span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              )}
            </div>
            {metric.description && (
              <p className="m-0 text-[0.8125rem] lg:text-[0.875rem] text-slate-ink leading-snug line-clamp-2 max-w-[44ch]">
                {metric.description}
              </p>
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