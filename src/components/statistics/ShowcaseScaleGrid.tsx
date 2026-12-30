import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { STATISTICS_CONTENT, type ExhibitionMetric } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { EngineeringRadialNetwork } from './st01/EngineeringRadialNetwork';
import { InstitutionsSplitFlap } from './st01/InstitutionsSplitFlap';
import { ParticipationAreaChart } from './st01/ParticipationAreaChart';
import { PrecisionGauge } from './st01/PrecisionGauge';
import { StallsFloorPlan } from './st01/StallsFloorPlan';
import { ST01_TIMING, type StatVisualHandle } from './st01/useStatisticsAnimation';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ShowcaseScaleGrid() {
  const prefersReducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const visualRefs = useRef<(StatVisualHandle | null)[]>([]);
  const staggerTimersRef = useRef<number[]>([]);
  const playedEntranceRef = useRef(false);
  const hoveredIdxRef = useRef<number | null>(null);

  const metrics: ExhibitionMetric[] = useMemo(() => {
    const { featured, secondary, supporting } = STATISTICS_CONTENT;
    return [featured, secondary, ...supporting];
  }, []);

  const clearStaggers = useCallback(() => {
    staggerTimersRef.current.forEach((t) => window.clearTimeout(t));
    staggerTimersRef.current = [];
  }, []);

  useEffect(() => clearStaggers, [clearStaggers]);

  // One-shot staggered entrance reveal on first scroll arrival
  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid || prefersReducedMotion || playedEntranceRef.current) return;

      const tiles = grid.querySelectorAll<HTMLElement>('[data-impact-tile]');
      gsap.set(tiles, { opacity: 0, y: 12 });

      gsap.to(tiles, {
        opacity: 1,
        y: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: grid,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            playedEntranceRef.current = true;
            clearStaggers();
            visualRefs.current.forEach((h, i) => {
              if (!h) return;
              const tid = window.setTimeout(() => h.reveal(), i * ST01_TIMING.staggerMs);
              staggerTimersRef.current.push(tid);
            });
          },
        },
      });
    },
    { scope: gridRef, dependencies: [prefersReducedMotion], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!prefersReducedMotion) return;
    clearStaggers();
    visualRefs.current.forEach((h) => h?.settle());
  }, [prefersReducedMotion, clearStaggers]);

  // Trigger ONE clean rewind-and-replay cycle per deliberate hover entry
  const handleEnter = useCallback(
    (idx: number) => {
      if (prefersReducedMotion || hoveredIdxRef.current === idx) return;
      hoveredIdxRef.current = idx;
      visualRefs.current[idx]?.rewindAndReplay();
    },
    [prefersReducedMotion],
  );

  const handleLeave = useCallback((idx: number) => {
    if (hoveredIdxRef.current === idx) {
      hoveredIdxRef.current = null;
    }
    visualRefs.current[idx]?.settle();
  }, []);

  const renderVisual = (metric: ExhibitionMetric, idx: number) => {
    const setRef = (el: StatVisualHandle | null) => {
      visualRefs.current[idx] = el;
    };

    switch (metric.instrument) {
      case 'seven-segment':
        return (
          <PrecisionGauge
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'odometer':
        return (
          <ParticipationAreaChart
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'zone-segments':
        return (
          <EngineeringRadialNetwork
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'flip-counter':
        return (
          <InstitutionsSplitFlap
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
      case 'segments':
        return (
          <StallsFloorPlan
            ref={setRef}
            value={metric.value}
            microLabel={metric.microLabel}
            reducedMotion={prefersReducedMotion}
          />
        );
    }
  };

  const getSpanClass = (idx: number) => {
    if (idx < 3) return 'col-span-1 sm:col-span-1 lg:col-span-2';
    if (idx === 4) return 'col-span-1 sm:col-span-2 lg:col-span-3';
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
          onPointerEnter={event => { if (event.pointerType === 'mouse') handleEnter(idx); }}
          onFocus={event => { if (event.target.matches(":focus-visible")) handleEnter(idx); }}
          onBlur={() => handleLeave(idx)}
          onMouseLeave={() => handleLeave(idx)}
          className={cn(
            'group relative flex flex-col justify-between gap-1 min-w-0 lg:min-h-[230px] p-3 sm:p-5 lg:p-6 scroll-mt-24',
            'border-r border-b border-navy/20 rounded-none',
            idx % 2 === 0 ? 'bg-ivory' : 'bg-white',
            'hover:bg-[#F3EFE5] focus-within:bg-[#F3EFE5] transition-colors duration-200',
            getSpanClass(idx),
          )}
        >
          <span className="sr-only">{metric.value} {metric.label}</span>
          <div className="flex-1 flex items-center py-2 min-w-0">
            {renderVisual(metric, idx)}
          </div>
          <h4 className="font-display font-semibold text-base border-t border-navy/15 mt-3">
            {metric.ctaTo ? (
              <Link to={metric.ctaTo} className="flex items-center justify-between gap-2 min-h-11 hover:text-red">
                {metric.label}
                <ArrowUpRight size={17} aria-hidden />
              </Link>
            ) : metric.label}
          </h4>
        </article>
      ))}
    </div>
  );
}
