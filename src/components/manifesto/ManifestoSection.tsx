import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw } from 'lucide-react';
import {
  Container,
  ImageCaption,
  ImageFrame,
  OrangeAsterisk,
  PaperDivider,
  PaperEdge,
  PaperFrame,
  PaperTexture,
  SectionChapter,
} from '@/components';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { StaticSceneFallback } from '@/components/internal-exhibition/StaticSceneFallback';
import { MANIFESTO_CONTENT } from '@/config/manifesto';
import { STATISTICS_CONTENT } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { ShowcaseScaleGrid } from '../statistics/ShowcaseScaleGrid';

const MiniatureModelStage = lazy(() =>
  import('@/components/internal-exhibition/scenes/MiniatureModelScene'),
);

gsap.registerPlugin(ScrollTrigger);

export interface ManifestoSectionProps {
  /** Optionally hide dark manifesto + stats when reusing only the About story on /about. */
  showManifestoBanner?: boolean;
  /** Render the integrated Showcase Scale impact report inside S02. */
  showStatistics?: boolean;
}

/**
 * Section 02 (`#about`) — Ideas Beyond Boundaries.
 * Single unified semantic section merging:
 *   1. Deep Navy manifesto cover spread (entering via natural torn-paper top edge)
 *   2. Warm Ivory asymmetric catalogue pillars (Curiosity, Creativity, Innovation)
 *   3. Verified Showcase Scale impact report & interactive instruments
 */
export function ManifestoSection({
  showManifestoBanner = true,
  showStatistics = true,
}: ManifestoSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const curiosityFrameRef = useRef<HTMLDivElement>(null);
  const curiosityImgRef = useRef<HTMLImageElement>(null);
  const [curiosityImgError, setCuriosityImgError] = useState(false);
  const [creativityImgError, setCreativityImgError] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const manifestoBlock = section.querySelector<HTMLElement>('[data-manifesto-band]');
      if (manifestoBlock) {
        const lines = manifestoBlock.querySelectorAll<HTMLElement>('[data-mf-line]');
        const ring = manifestoBlock.querySelector<SVGCircleElement>('[data-mf-ring]');
        const tl = gsap.timeline({
          defaults: { ease: GSAP_EASE.entrance },
          scrollTrigger: { trigger: manifestoBlock, start: 'top 78%', once: true },
        });
        tl.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.68, stagger: 0.08, clearProps: 'transform,opacity' },
          0,
        );
        if (ring) {
          const circumference = 2 * Math.PI * 36;
          gsap.set(ring, { strokeDasharray: circumference, strokeDashoffset: circumference });
          tl.to(ring, { strokeDashoffset: 0, duration: 0.9, ease: GSAP_EASE.panel }, 0.14);
        }
      }

      section.querySelectorAll<HTMLElement>('[data-mf-reveal]').forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: GSAP_EASE.content,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: block, start: 'top 84%', once: true },
          },
        );
      });
    }, section);

    const mm = gsap.matchMedia();
    if (curiosityFrameRef.current && curiosityImgRef.current && !curiosityImgError) {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          curiosityImgRef.current,
          { y: -18, scale: 1.07 },
          {
            y: 18,
            scale: 1.07,
            ease: 'none',
            scrollTrigger: {
              trigger: curiosityFrameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [prefersReducedMotion, curiosityImgError]);

  const { statement, about } = MANIFESTO_CONTENT;
  const { curiosity, creativity, editorialInterlude, innovation } = about.blocks;
  const { heading: statsHeading, intro: statsIntro } = STATISTICS_CONTENT;

  return (
    <section
      ref={sectionRef}
      id="about"
      data-surface="navy"
      aria-labelledby="about-section-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S01 -> S02 Natural Torn Paper Edge (Ivory printed ribbon -> Deep Navy manifesto) */}
      {showManifestoBanner && (
        <div className="relative bg-navy text-ivory">
          <PaperEdge
            variant="torn"
            fill="var(--palette-navy)"
            backFill="var(--palette-ivory-subtle)"
            position="top"
          />
          <PaperTexture tone="dark" />

          <div
            data-manifesto-band
            className="relative z-[1]"
            style={{ paddingBlock: 'clamp(3.5rem, 2.5rem + 4vw, 7rem)' }}
          >
            <Container>
              <div className="flex flex-col gap-10 md:gap-14">
                <div className="flex items-center justify-between gap-6 pb-5 border-b border-ivory/15">
                  <SectionChapter index="02" label="Ideas Beyond Boundaries" tone="dark" />
                  <span aria-hidden="true" className="hidden sm:block h-px flex-1 max-w-40 bg-ivory/20" />
                </div>

                <div className="editorial-grid items-end gap-y-8">
                  <div className="col-span-4 md:col-span-8 lg:col-span-10 min-w-0">
                    <h2
                      id="about-section-heading"
                      className="m-0 font-display font-semibold text-ivory leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.05rem+4.8vw,6.75rem)]"
                    >
                      <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                        <span data-mf-line className="inline-block">{statement.line1}</span>
                      </span>
                      <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                        <span data-mf-line className="inline-block">
                          {statement.line2Prefix}
                          <span className="type-editorial-italic font-normal text-orange tracking-[-0.02em]">
                            {statement.line2Emphasis}
                          </span>
                        </span>
                      </span>
                      <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                        <span data-mf-line className="inline-block">{statement.line3}</span>
                      </span>
                    </h2>
                  </div>

                  <div className="col-span-4 md:col-span-8 lg:col-span-2 flex lg:justify-end">
                    <div className="relative inline-flex items-center justify-center w-20 h-20" aria-hidden="true">
                      <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                        <circle
                          data-mf-ring
                          cx="40"
                          cy="40"
                          r="36"
                          stroke="rgba(247, 244, 236, 0.35)"
                          strokeWidth="1.25"
                        />
                      </svg>
                      <OrangeAsterisk size={22} strokeWidth={2.4} className="absolute" />
                    </div>
                  </div>
                </div>

                <p className="type-label text-ivory/70 pt-4 border-t border-ivory/15 max-w-xl m-0">
                  {statement.subnote}
                </p>
              </div>
            </Container>
          </div>
        </div>
      )}

      {/* WARM IVORY CATALOGUE SPREAD: Asymmetric Pillars + Integrated Impact Statistics */}
      <div data-surface="ivory" className="relative bg-ivory text-navy">
        {showManifestoBanner && (
          <PaperEdge
            variant="deckled"
            fill="var(--palette-ivory)"
            backFill="var(--palette-navy)"
            layerFill="#E6E0D3"
            position="top"
          />
        )}
        <PaperTexture tone="light" />

        <Container className="relative z-[1] py-14 md:py-20 lg:py-24">
          <div className="editorial-grid items-start gap-y-12 lg:gap-y-0">
            {/* LEFT — Sticky Heading */}
            <aside className="col-span-4 md:col-span-8 lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-6 lg:pr-10">
              {!showManifestoBanner && (
                <SectionChapter index="02" label="Ideas Beyond Boundaries" />
              )}
              <h3 className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.03em] text-[clamp(2.125rem,1.2rem+3.1vw,4.5rem)]">
                <span className="block">{about.stickyHeadline.line1}</span>
                <span className="block type-editorial-italic font-normal text-red leading-[1.06] tracking-[-0.02em]">
                  {about.stickyHeadline.line2Emphasis}
                </span>
                <span className="block">{about.stickyHeadline.line3}</span>
              </h3>
              <p className="type-body text-slate-ink max-w-[36ch] m-0">
                {about.stickyNote}
              </p>
              <PaperDivider withMark className="max-w-[200px]" />

              {/* Conceptual 3D Architectural Scale Miniature */}
              <div className="pt-2">
                <PaperSceneFrame
                  stampLabel="Scale Model"
                  stampSublabel="Conceptual Layout"
                  caption="Conceptual architectural miniature illustrating the six-zone atrium layout."
                  tone="white"
                  aspectClass="aspect-[16/10]"
                  layered
                >
                  <Suspense
                    fallback={
                      <StaticSceneFallback
                        title="Conceptual Exhibition Scale Model"
                        variant="miniature"
                      />
                    }
                  >
                    <MiniatureModelStage />
                  </Suspense>
                </PaperSceneFrame>
              </div>
            </aside>

            {/* RIGHT — Varied Catalogue Pillars */}
            <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-14 md:gap-18 min-w-0">
              {/* Curiosity */}
              <article data-mf-reveal className="flex flex-col gap-6 pb-12 border-b border-ivory-rule">
                <figure className="m-0 flex flex-col gap-3">
                  <PaperFrame tone="white" layered>
                    <div
                      ref={curiosityFrameRef}
                      className="relative w-full aspect-[16/10] overflow-hidden bg-ivory-subtle"
                    >
                      {!curiosityImgError ? (
                        <img
                          ref={curiosityImgRef}
                          src={curiosity.media.src}
                          alt={curiosity.media.alt}
                          width={curiosity.media.width}
                          height={curiosity.media.height}
                          loading="lazy"
                          decoding="async"
                          onError={() => setCuriosityImgError(true)}
                          className="h-full w-full object-cover object-center will-change-transform"
                        />
                      ) : (
                        <ImageFrame aspect="16/9" placeholderLabel={curiosity.media.caption} className="border-0 h-full" />
                      )}
                    </div>
                  </PaperFrame>
                  <ImageCaption figure={curiosity.media.figureNumber} credit={curiosity.media.credit}>
                    {curiosity.media.caption}
                  </ImageCaption>
                </figure>
                <div className="flex flex-col gap-2.5 max-w-2xl">
                  <span className="type-label type-tabular text-red">{curiosity.index} — Pillar</span>
                  <h4 className="type-subsection text-navy m-0">{curiosity.title}</h4>
                  <p className="type-body text-slate-ink leading-[1.7] m-0">{curiosity.body}</p>
                </div>
              </article>

              {/* Creativity */}
              <article data-mf-reveal className="grid grid-cols-1 sm:grid-cols-12 gap-7 items-center pb-12 border-b border-ivory-rule">
                <div className="sm:col-span-6">
                  <figure className="m-0 flex flex-col gap-3">
                    <PaperFrame tone="white" foldedCorner>
                      <div className="relative w-full aspect-[4/5] overflow-hidden bg-ivory-subtle">
                        {!creativityImgError ? (
                          <img
                            src={creativity.media.src}
                            alt={creativity.media.alt}
                            width={creativity.media.width}
                            height={creativity.media.height}
                            loading="lazy"
                            decoding="async"
                            onError={() => setCreativityImgError(true)}
                            className="h-full w-full object-cover object-center"
                          />
                        ) : (
                          <ImageFrame aspect="4/5" placeholderLabel={creativity.media.caption} className="border-0 h-full" />
                        )}
                      </div>
                    </PaperFrame>
                    <ImageCaption figure={creativity.media.figureNumber} credit={creativity.media.credit}>
                      {creativity.media.caption}
                    </ImageCaption>
                  </figure>
                </div>
                <div className="sm:col-span-6 flex flex-col gap-3">
                  <span className="type-label type-tabular text-red">{creativity.index} — Pillar</span>
                  <h4 className="type-subsection text-navy m-0">{creativity.title}</h4>
                  <p className="type-body text-slate-ink leading-[1.7] m-0">{creativity.body}</p>
                </div>
              </article>

              {/* Interlude */}
              <div data-mf-reveal className="py-2 flex flex-col gap-4 border-l-2 border-red pl-6">
                <span className="type-label text-slate-ink">{editorialInterlude.label}</span>
                <p className="m-0 type-editorial-italic text-navy leading-[1.2] tracking-[-0.015em] text-[clamp(1.5rem,1.05rem+1.6vw,2.5rem)] max-w-[26ch]">
                  {editorialInterlude.prefix}
                  <span className="text-red">{editorialInterlude.emphasis}</span>
                  {editorialInterlude.prefix}
                  <span className="text-red">{editorialInterlude.emphasis}</span>
                </p>
              </div>

              {/* Innovation */}
              <article data-mf-reveal className="flex flex-col gap-6 pt-8 border-t border-navy/25">
                <div className="flex flex-col gap-2.5">
                  <span className="type-label type-tabular text-red">{innovation.index} — Pillar</span>
                  <h4 className="type-subsection text-navy m-0">{innovation.title}</h4>
                  <p className="font-display font-medium text-navy leading-[1.2] tracking-[-0.02em] text-[clamp(1.25rem,1rem+0.9vw,1.875rem)] max-w-[28ch] m-0">
                    {innovation.statement}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {innovation.columns.map((paragraph, index) => (
                    <p key={index} className="type-body text-slate-ink leading-[1.7] m-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </div>
          </div>

          {/* INTEGRATED SHOWCASE SCALE IMPACT REPORT (merged inside S02 #about) */}
          {showStatistics && (
            <div className="mt-16 md:mt-20 pt-12 md:pt-16 border-t border-navy/25">
              <div className="editorial-grid items-end gap-y-4 pb-6">
                <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-2 min-w-0">
                  <span className="type-label type-tabular text-red">Exhibition Impact Report</span>
                  <h3 className="m-0 font-display font-bold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(1.875rem,1.2rem+2.2vw,3.375rem)]">
                    {statsHeading.line1}{' '}
                    <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                      {statsHeading.line2Emphasis}
                    </span>
                    {statsHeading.line2Rest}
                  </h3>
                </div>
                <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2.5 lg:items-end lg:text-right">
                  <p className="text-[0.875rem] text-slate-ink leading-snug max-w-sm m-0">
                    {statsIntro}
                  </p>
                  <div className="inline-flex items-center gap-2 self-start lg:self-end">
                    {!prefersReducedMotion && (
                      <button
                        type="button"
                        onClick={() => setIsAutoPlaying((prev) => !prev)}
                        aria-pressed={isAutoPlaying}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3 py-1 border type-label text-[0.6875rem] rounded-none cursor-pointer transition-colors',
                          isAutoPlaying
                            ? 'bg-navy text-ivory border-navy'
                            : 'bg-white text-navy border-navy/25 hover:border-navy',
                        )}
                      >
                        {isAutoPlaying ? <Pause className="w-3 h-3" aria-hidden="true" /> : <Play className="w-3 h-3" aria-hidden="true" />}
                        <span>{isAutoPlaying ? 'Auto On' : 'Auto Off'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setReplayCount((n) => n + 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 border border-navy/25 bg-white text-navy hover:border-navy type-label text-[0.6875rem] rounded-none cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Replay</span>
                    </button>
                  </div>
                </div>
              </div>

              <ShowcaseScaleGrid isAutoPlaying={isAutoPlaying} replayCount={replayCount} />
            </div>
          )}
        </Container>
      </div>
    </section>
  );
}