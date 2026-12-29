import { useEffect, useRef, useState } from 'react';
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
import { ArchitecturalExperience } from '@/components/architectural-view';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { CHAPTER } from '@/config/event';
import { MANIFESTO_CONTENT } from '@/config/manifesto';
import { STATISTICS_CONTENT } from '@/config/statistics';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { ShowcaseScaleGrid } from '../statistics/ShowcaseScaleGrid';

gsap.registerPlugin(ScrollTrigger);

export interface ManifestoSectionProps {
  /** Optionally hide dark manifesto + stats when reusing only the About story on /about. */
  showManifestoBanner?: boolean;
  /** Render the integrated Showcase Scale impact report inside S02. */
  showStatistics?: boolean;
}

/**
 * Section 02 (`#about`) — About the Exhibition.
 * Restores the previous asymmetric editorial spread layout:
 *   1. Deep Navy manifesto cover band (entering via torn paper edge)
 *   2. Warm Ivory sticky left column featuring current ArchitecturalExperience
 *   3. Scrolling right catalogue pillars (Curiosity, Creativity, Interlude, Innovation)
 *   4. Integrated Innovation in Numbers dashboard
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
  const [replaySpinning, setReplaySpinning] = useState(false);

  const handleGlobalReplay = () => {
    setReplayCount((n) => n + 1);
    if (!prefersReducedMotion) {
      setReplaySpinning(true);
      window.setTimeout(() => setReplaySpinning(false), 520);
    }
  };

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
  const { intro: statsIntro } = STATISTICS_CONTENT;

  return (
    <section
      ref={sectionRef}
      id="about"
      data-surface="navy"
      aria-labelledby="about-section-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S01 -> S02 Natural Torn Paper Edge */}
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
            style={{ paddingBlock: 'var(--section-space)' }}
          >
            <Container>
              <div className="flex flex-col gap-6">
                <div className="flex items-start justify-between gap-6 pb-6 border-b border-ivory/15">
                  <div className="flex flex-col gap-3 min-w-0 flex-1">
                    <span className="font-sans font-semibold uppercase text-[0.6875rem] sm:text-[0.75rem] tracking-[0.12em] text-orange">
                      {CHAPTER.about} / EXHIBITION OVERVIEW
                    </span>
                    <div className="overflow-hidden">
                      <h2
                        id="about-section-heading"
                        data-mf-line
                        className="m-0 type-section-arch normal-case not-italic text-ivory"
                      >
                        About the Exhibition
                      </h2>
                    </div>
                    <p className="m-0 font-sans text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-ivory/78 max-w-[62ch]">
                      Explore student-built engineering projects, emerging technologies and practical innovations across seven technical disciplines.
                    </p>
                  </div>

                  <div className="hidden sm:inline-flex relative items-center justify-center w-14 h-14 shrink-0" aria-hidden="true">
                    <svg width="56" height="56" viewBox="0 0 80 80" fill="none">
                      <circle
                        data-mf-ring
                        cx="40"
                        cy="40"
                        r="36"
                        stroke="rgba(247, 244, 236, 0.32)"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <OrangeAsterisk size={16} strokeWidth={2.4} className="absolute" />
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

      {/* WARM IVORY CATALOGUE SPREAD: Sticky Left + ArchitecturalExperience + Right Pillars */}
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
            {/* LEFT — Sticky Heading + FIG. 02 Photography */}
            <aside className="col-span-4 md:col-span-8 lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-6 lg:pr-10">
              {!showManifestoBanner && (
                <SectionChapter index={CHAPTER.about} label="Ideas Beyond Boundaries" />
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

              <div className="pt-2">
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
              </div>
            </aside>

            {/* RIGHT — ArchitecturalExperience + Varied Catalogue Pillars */}
            <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-14 md:gap-18 min-w-0">
              {/* Curiosity */}
              <article data-mf-reveal className="flex flex-col gap-6 pb-12 border-b border-ivory-rule">
                <PaperSceneFrame
                  stampLabel="Scale model"
                  stampSublabel="Exhibition hall"
                  metaRight="Isometric study"
                  caption="Conceptual architectural miniature illustrating the exhibition hall layout."
                  tone="white"
                  aspectClass="aspect-[16/10]"
                  layered
                >
                  <ArchitecturalExperience />
                </PaperSceneFrame>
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

          {/* COMPACT INTERACTIVE EXHIBITION IMPACT REPORT */}
          {showStatistics && (
            <div data-impact-report className="mt-12 md:mt-14 pt-10 md:pt-12 border-t border-navy/25 scroll-mt-20">
              <div className="flex flex-col gap-3 pb-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="type-label type-tabular text-red tracking-[0.16em]">
                    {STATISTICS_CONTENT.chapter.eyebrow}
                  </span>
                  <span className="type-label type-tabular text-slate-ink tracking-[0.16em]">
                    {STATISTICS_CONTENT.chapter.institutionTag}
                  </span>
                </div>

                <div className="flex flex-col gap-4">
                  <h3 className="m-0 type-section-arch normal-case not-italic text-navy">
                    Innovation in Numbers
                  </h3>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[0.9375rem] text-slate-ink leading-snug max-w-[54ch] m-0">
                      {statsIntro}
                    </p>
                    <button
                      type="button"
                      onClick={handleGlobalReplay}
                      aria-label="Replay all impact report animations"
                      title="Replay animations"
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 border border-navy/20 bg-white text-navy hover:border-navy hover:bg-ivory-subtle type-label text-[0.6875rem] rounded-[2px] cursor-pointer shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 self-start sm:self-auto"
                    >
                      <RotateCcw
                        className="w-3 h-3 transition-transform duration-500 ease-out"
                        style={{ transform: replaySpinning ? 'rotate(-360deg)' : 'rotate(0deg)' }}
                        aria-hidden="true"
                      />
                      <span>Replay</span>
                    </button>
                  </div>
                </div>
              </div>

              <ShowcaseScaleGrid replayCount={replayCount} />
            </div>
          )}
        </Container>
      </div>
    </section>
  );
}
