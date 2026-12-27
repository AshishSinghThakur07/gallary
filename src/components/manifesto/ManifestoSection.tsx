import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Container,
  EditorialLabel,
  ImageCaption,
  ImageFrame,
  OrangeAsterisk,
} from '@/components';
import { MANIFESTO_CONTENT } from '@/config/manifesto';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export interface ManifestoSectionProps {
  /** Optionally hide the dark manifesto banner when reusing only the About story on /about. */
  showManifestoBanner?: boolean;
}

/**
 * Exhibition Manifesto (Deep Navy) followed by the asymmetric About storytelling
 * chapter (Warm Ivory) with desktop sticky editorial heading, scroll-driven masked
 * typography, SVG line-drawing mark, and cinematic image reveals.
 */
export function ManifestoSection({ showManifestoBanner = true }: ManifestoSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const curiosityFrameRef = useRef<HTMLDivElement>(null);
  const curiosityImgRef = useRef<HTMLImageElement>(null);
  const [curiosityImgError, setCuriosityImgError] = useState(false);
  const [creativityImgError, setCreativityImgError] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Oversized Manifesto line-by-line scroll reveal + geometric line draw
      const manifestoBlock = root.querySelector<HTMLElement>('[data-manifesto-band]');
      if (manifestoBlock) {
        const chapter = manifestoBlock.querySelectorAll<HTMLElement>('[data-mf-chapter]');
        const lines = manifestoBlock.querySelectorAll<HTMLElement>('[data-mf-line]');
        const ring = manifestoBlock.querySelector<SVGCircleElement>('[data-mf-ring]');
        const asterisk = manifestoBlock.querySelector<HTMLElement>('[data-mf-asterisk]');
        const note = manifestoBlock.querySelector<HTMLElement>('[data-mf-note]');

        const tl = gsap.timeline({
          defaults: { ease: GSAP_EASE.entrance },
          scrollTrigger: {
            trigger: manifestoBlock,
            start: 'top 76%',
            once: true,
          },
        });

        tl.fromTo(
          chapter,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, clearProps: 'transform,opacity' },
          0,
        )
          .fromTo(
            lines,
            { yPercent: 108, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.085,
              clearProps: 'transform,opacity',
            },
            0.08,
          )
          .fromTo(
            note,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5, clearProps: 'transform,opacity' },
            0.38,
          );

        if (ring) {
          const circumference = 2 * Math.PI * 36;
          gsap.set(ring, {
            strokeDasharray: circumference,
            strokeDashoffset: circumference,
          });
          tl.to(
            ring,
            {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: GSAP_EASE.panel,
            },
            0.18,
          );
        }

        if (asterisk) {
          tl.fromTo(
            asterisk,
            { scale: 0.65, rotate: -45, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.65, clearProps: 'transform,opacity' },
            0.34,
          );
        }
      }

      // 2. Cinematic image mask reveals & caption stagger on scroll
      const imageBlocks = root.querySelectorAll<HTMLElement>('[data-mf-image-block]');
      imageBlocks.forEach((block) => {
        const mask = block.querySelector<HTMLElement>('[data-mf-photo-mask]');
        const inner = block.querySelector<HTMLElement>('[data-mf-photo-scale]');
        const caption = block.querySelector<HTMLElement>('[data-mf-caption]');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: 'top 80%',
            once: true,
          },
        });

        if (mask) {
          tl.fromTo(
            mask,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.85,
              ease: GSAP_EASE.panel,
              clearProps: 'clipPath',
            },
            0,
          );
        }

        if (inner) {
          tl.fromTo(
            inner,
            { scale: 1.06 },
            { scale: 1, duration: 0.95, ease: GSAP_EASE.content, clearProps: 'transform' },
            0,
          );
        }

        if (caption) {
          tl.fromTo(
            caption,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.48, ease: GSAP_EASE.content, clearProps: 'transform,opacity' },
            0.34,
          );
        }
      });

      // 3. Staggered reveal for editorial text blocks
      const textBlocks = root.querySelectorAll<HTMLElement>('[data-mf-reveal]');
      textBlocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: GSAP_EASE.content,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: block,
              start: 'top 84%',
              once: true,
            },
          },
        );
      });
    }, root);

    // 4. Desktop-only subtle parallax on the dominant Curiosity photograph
    const mm = gsap.matchMedia();
    if (curiosityFrameRef.current && curiosityImgRef.current && !curiosityImgError) {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          curiosityImgRef.current,
          { y: -22, scale: 1.08 },
          {
            y: 22,
            scale: 1.08,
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

  const { chapter, statement, about } = MANIFESTO_CONTENT;
  const { curiosity, creativity, editorialInterlude, innovation } = about.blocks;

  return (
    <div ref={rootRef}>
      {/* =================================================================
          PART A — OVERSIZED MANIFESTO (DEEP NAVY CANVAS)
          ================================================================= */}
      {showManifestoBanner && (
        <section
          data-manifesto-band
          data-surface="navy"
          aria-label="Exhibition manifesto"
          className="relative w-full bg-navy text-ivory surface-paper overflow-x-clip border-t-2 border-orange"
        >
          <Container
            className="flex flex-col gap-12 md:gap-16 lg:gap-20"
            as="div"
          >
            <div style={{ paddingBlock: 'var(--section-space)' }} className="flex flex-col gap-12 md:gap-16 lg:gap-20">
              {/* Chapter Intro */}
              <div className="flex items-center justify-between gap-6 pb-5 border-b border-ivory/15">
                <div data-mf-chapter className="inline-flex items-center gap-3 type-label type-tabular text-ivory">
                  <OrangeAsterisk size={11} strokeWidth={2.8} />
                  <span className="text-orange">{chapter.index}</span>
                  <span aria-hidden="true" className="text-ivory/35">/</span>
                  <span>{chapter.label}</span>
                </div>
                <span
                  data-mf-chapter
                  aria-hidden="true"
                  className="hidden sm:block h-px flex-1 max-w-44 bg-ivory/20"
                />
              </div>

              {/* Oversized Multi-Line Manifesto + Expanding Circular Graphic */}
              <div className="editorial-grid items-end gap-y-10">
                <div className="col-span-4 md:col-span-8 lg:col-span-10 min-w-0">
                  <h2 className="m-0 font-display font-semibold text-ivory leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.05rem+5.1vw,7.25rem)]">
                    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                      <span data-mf-line className="inline-block">
                        {statement.line1}
                      </span>
                    </span>
                    <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                      <span data-mf-line className="inline-block">
                        {statement.line2Prefix}
                        <span className="type-editorial-italic font-normal text-orange tracking-[-0.02em]">
                          {statement.line2Emphasis}
                        </span>
                      </span>
                    </span>
                    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                      <span data-mf-line className="inline-block">
                        {statement.line3}
                      </span>
                    </span>
                  </h2>
                </div>

                {/* Minimal SVG Line-Drawing Graphic */}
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
                    <span data-mf-asterisk className="absolute inline-flex">
                      <OrangeAsterisk size={24} strokeWidth={2.4} />
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtle Editorial Footnote */}
              <p
                data-mf-note
                className="type-label text-ivory/65 pt-4 border-t border-ivory/15 max-w-xl"
              >
                {statement.subnote}
              </p>
            </div>
          </Container>
        </section>
      )}

      {/* =================================================================
          PART B — ASYMMETRIC ABOUT STORYTELLING (WARM IVORY CANVAS)
          ================================================================= */}
      <section
        id="about-story"
        data-surface="ivory"
        aria-labelledby="about-story-heading"
        className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule"
        style={{ paddingBlock: 'var(--section-space)' }}
      >
        <Container>
          <div className="editorial-grid items-start gap-y-12 lg:gap-y-0">
            {/* LEFT COLUMN — Sticky Editorial Heading (4-5 cols on desktop) */}
            <aside className="col-span-4 md:col-span-8 lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-6 lg:pr-10">
              <div className="flex items-center gap-3">
                <EditorialLabel variant="asterisk">{about.chapterIndex} / {about.chapterLabel}</EditorialLabel>
              </div>

              <h2
                id="about-story-heading"
                className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.03em] text-[clamp(2.25rem,1.25rem+3.4vw,4.75rem)]"
              >
                <span className="block">{about.stickyHeadline.line1}</span>
                <span className="block type-editorial-italic font-normal text-red leading-[1.06] tracking-[-0.02em]">
                  {about.stickyHeadline.line2Emphasis}
                </span>
                <span className="block">{about.stickyHeadline.line3}</span>
              </h2>

              <p className="type-body text-slate-ink max-w-[34ch]">
                {about.stickyNote}
              </p>

              <div className="hidden lg:flex items-center gap-3 pt-2" aria-hidden="true">
                <OrangeAsterisk size={14} strokeWidth={2.5} />
                <span className="h-px w-20 bg-navy/25" />
                <span className="h-1.5 w-1.5 rounded-full bg-red" />
              </div>
            </aside>

            {/* RIGHT COLUMN — Three Varied Editorial Narrative Blocks (7 cols) */}
            <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-16 md:gap-20 lg:gap-24 min-w-0">
              {/* BLOCK 01 — CURIOSITY (Large Landscape Photo Followed by Text) */}
              <article data-mf-image-block className="flex flex-col gap-7 pb-14 border-b border-ivory-rule">
                <figure className="m-0 flex flex-col gap-3">
                  <div
                    ref={curiosityFrameRef}
                    data-mf-photo-mask
                    className="relative w-full aspect-[16/10] overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle"
                  >
                    <div data-mf-photo-scale className="h-full w-full will-change-transform">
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
                        <ImageFrame
                          aspect="16/9"
                          placeholderLabel={curiosity.media.caption}
                          className="border-0 h-full"
                        />
                      )}
                    </div>
                  </div>
                  <div data-mf-caption>
                    <ImageCaption
                      figure={curiosity.media.figureNumber}
                      credit={curiosity.media.credit}
                    >
                      {curiosity.media.caption}
                    </ImageCaption>
                  </div>
                </figure>

                <div data-mf-reveal className="flex flex-col gap-3 max-w-2xl">
                  <span className="type-label type-tabular text-red">
                    {curiosity.index} — Discipline Pillar
                  </span>
                  <h3 className="type-subsection text-navy">{curiosity.title}</h3>
                  <p className="type-body text-slate-ink leading-[1.7]">{curiosity.body}</p>
                </div>
              </article>

              {/* BLOCK 02 — CREATIVITY (Split-Screen Image & Narrative) */}
              <article
                data-mf-image-block
                className="grid grid-cols-1 sm:grid-cols-12 gap-7 sm:gap-8 items-center pb-14 border-b border-ivory-rule"
              >
                <div className="sm:col-span-6 min-w-0">
                  <figure className="m-0 flex flex-col gap-3">
                    <div
                      data-mf-photo-mask
                      className="relative w-full aspect-[4/5] overflow-hidden rounded-none border border-navy/15 bg-ivory-subtle"
                    >
                      <div data-mf-photo-scale className="h-full w-full will-change-transform">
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
                          <ImageFrame
                            aspect="4/5"
                            placeholderLabel={creativity.media.caption}
                            className="border-0 h-full"
                          />
                        )}
                      </div>
                    </div>
                    <div data-mf-caption>
                      <ImageCaption
                        figure={creativity.media.figureNumber}
                        credit={creativity.media.credit}
                      >
                        {creativity.media.caption}
                      </ImageCaption>
                    </div>
                  </figure>
                </div>

                <div data-mf-reveal className="sm:col-span-6 flex flex-col gap-4">
                  <span className="type-label type-tabular text-red">
                    {creativity.index} — Discipline Pillar
                  </span>
                  <h3 className="type-subsection text-navy">{creativity.title}</h3>
                  <p className="type-body text-slate-ink leading-[1.7]">{creativity.body}</p>
                </div>
              </article>

              {/* EDITORIAL STATEMENT INTERLUDE (Not attributed to any fabricated person) */}
              <div data-mf-reveal className="py-4 md:py-6 flex flex-col gap-5 border-l-2 border-red pl-6 md:pl-8">
                <span className="type-label text-slate-ink">
                  {editorialInterlude.label}
                </span>
                <p className="m-0 type-editorial-italic text-navy leading-[1.2] tracking-[-0.015em] text-[clamp(1.625rem,1.1rem+1.8vw,2.75rem)] max-w-[26ch]">
                  {editorialInterlude.prefix}
                  <span className="text-red">{editorialInterlude.emphasis}</span>
                </p>
              </div>

              {/* BLOCK 03 — INNOVATION (Expressive Statement + Dual-Column Reading) */}
              <article
                data-mf-reveal
                className="flex flex-col gap-7 pt-10 border-t border-navy"
              >
                <div className="flex flex-col gap-3">
                  <span className="type-label type-tabular text-red">
                    {innovation.index} — Discipline Pillar
                  </span>
                  <h3 className="type-subsection text-navy">{innovation.title}</h3>
                  <p className="font-display font-medium text-navy leading-[1.18] tracking-[-0.02em] text-[clamp(1.375rem,1.05rem+1vw,2rem)] max-w-[28ch]">
                    {innovation.statement}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 pt-2">
                  {innovation.columns.map((paragraph, index) => (
                    <p
                      key={index}
                      className="type-body text-slate-ink leading-[1.7]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
