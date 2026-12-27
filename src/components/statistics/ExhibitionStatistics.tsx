import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Container, EditorialLabel } from '@/components';
import { STATISTICS_CONTENT } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';
import { AnimatedDivider } from './AnimatedDivider';
import { ShowcaseScaleGrid } from './ShowcaseScaleGrid';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * 03 / SHOWCASE SCALE — Single-viewport dynamic editorial statistics experience.
 *
 * Fits the chapter header, animated hairline, interactive instrument spotlight,
 * 6-metric selector matrix, and live zone breakdown comfortably on one desktop
 * screen while remaining naturally stacked on tablet and mobile viewports.
 */
export function ExhibitionStatistics() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [replayCount, setReplayCount] = useState(0);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion) return;

      const headingLines = section.querySelectorAll<HTMLElement>('[data-stat-heading]');
      const metaFade = section.querySelectorAll<HTMLElement>('[data-stat-meta]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });

      tl.fromTo(
        metaFade,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: GSAP_EASE.content,
          clearProps: 'transform,opacity',
        },
        0,
      ).fromTo(
        headingLines,
        { yPercent: 106, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.64,
          stagger: 0.08,
          ease: GSAP_EASE.entrance,
          clearProps: 'transform,opacity',
        },
        0.04,
      );
    },
    { scope: sectionRef, dependencies: [prefersReducedMotion] },
  );

  const { chapter, heading, intro } = STATISTICS_CONTENT;

  return (
    <section
      ref={sectionRef}
      id="in-numbers"
      data-surface="ivory"
      aria-labelledby="in-numbers-heading"
      className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule overflow-x-clip py-10 md:py-12 lg:py-6 xl:py-8 lg:min-h-[calc(100svh-var(--header-height-desktop-scrolled))] lg:flex lg:flex-col lg:justify-center"
    >
      <Container>
        {/* COMPACT EDITORIAL HEADER ROW */}
        <div className="editorial-grid items-end gap-y-3 pb-3.5 md:pb-4 xl:pb-5">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-2 min-w-0">
            <div data-stat-meta>
              <EditorialLabel variant="asterisk">
                {chapter.index} / {chapter.label}
              </EditorialLabel>
            </div>

            <h2
              id="in-numbers-heading"
              className="m-0 font-display font-bold text-navy leading-[0.96] tracking-[-0.032em] text-[clamp(2rem,1.25rem+2.35vw,3.625rem)]"
            >
              <span className="block lg:inline-block overflow-hidden pb-[0.05em] -mb-[0.05em] lg:mr-[0.26em]">
                <span data-stat-heading className="inline-block">
                  {heading.line1}
                </span>
              </span>
              <span className="block lg:inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] pt-[0.03em] -mt-[0.03em]">
                <span data-stat-heading className="inline-block">
                  <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                    {heading.line2Emphasis}
                  </span>
                  {heading.line2Rest}
                </span>
              </span>
            </h2>
          </div>

          <div
            data-stat-meta
            className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2.5 lg:items-end lg:text-right"
          >
            <p className="text-[0.875rem] xl:text-[0.9375rem] text-slate-ink leading-snug max-w-sm lg:ml-auto m-0">
              {intro}
            </p>

            {/* Playback & Replay controls */}
            <div className="inline-flex items-center gap-2 self-start lg:self-end">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  aria-pressed={isAutoPlaying}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 border type-label text-[0.6875rem] rounded-none cursor-pointer',
                    'transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                    isAutoPlaying
                      ? 'bg-navy text-ivory border-navy hover:bg-navy/90'
                      : 'bg-white text-navy border-navy/25 hover:border-navy',
                  )}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      <span>Auto On</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>Auto Off</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setReplayCount((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1 border border-navy/25 bg-white text-navy hover:border-navy hover:bg-ivory-subtle type-label text-[0.6875rem] rounded-none cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Replay</span>
              </button>
            </div>
          </div>
        </div>

        <AnimatedDivider tone="navy" />

        {/* SINGLE-PAGE INTERACTIVE INSTRUMENT DECK */}
        <ShowcaseScaleGrid
          isAutoPlaying={isAutoPlaying}
          replayCount={replayCount}
        />
      </Container>
    </section>
  );
}
