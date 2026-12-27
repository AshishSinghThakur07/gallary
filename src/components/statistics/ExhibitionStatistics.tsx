import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { RotateCcw } from 'lucide-react';
import { Container, EditorialLabel } from '@/components';
import { STATISTICS_CONTENT } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { AnimatedDivider } from './AnimatedDivider';
import { ShowcaseScaleGrid } from './ShowcaseScaleGrid';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * 03 / SHOWCASE SCALE — Asymmetric Swiss editorial statistics deck.
 *
 * Displays all five verified exhibition instruments simultaneously on one page
 * so visitors can read every count, description, and destination without clicking.
 */
export function ExhibitionStatistics() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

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
      className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule overflow-x-clip py-10 md:py-12"
    >
      <Container>
        {/* COMPACT HEADER ROW */}
        <div className="flex flex-col gap-3 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div data-stat-meta>
              <EditorialLabel variant="asterisk">{chapter.eyebrow}</EditorialLabel>
            </div>
            <span data-stat-meta className="type-label type-tabular text-slate-ink tracking-[0.16em]">
              {chapter.institutionTag}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h2
              id="in-numbers-heading"
              className="m-0 font-display font-bold text-navy leading-[1.04] tracking-[-0.03em] text-[clamp(1.75rem,1.4rem+1.4vw,2.75rem)]"
            >
              <span data-stat-heading className="inline-block mr-[0.26em]">
                {heading.line1}
              </span>
              <span
                data-stat-heading
                className="inline-block type-editorial-italic font-normal text-red tracking-[-0.02em]"
              >
                {heading.line2Emphasis}
              </span>
            </h2>

            <div data-stat-meta className="flex items-center gap-3 sm:text-right">
              <p className="text-[0.875rem] text-slate-ink leading-snug max-w-xs m-0">
                {intro}
              </p>
              <button
                type="button"
                onClick={() => setReplayCount((n) => n + 1)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 border border-navy/20 bg-white text-navy hover:border-navy hover:bg-ivory-subtle type-label text-[0.6875rem] rounded-[2px] cursor-pointer shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            </div>
          </div>
        </div>

        <AnimatedDivider tone="navy" />

        {/* COMPACT 6-COLUMN INTERACTIVE IMPACT GRID */}
        <ShowcaseScaleGrid replayCount={replayCount} />
      </Container>
    </section>
  );
}
