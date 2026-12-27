import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CircularOutline,
  Container,
  ImageCaption,
  ImageFrame,
  OrangeAsterisk,
  TextLink,
  VisitButton,
} from '@/components';
import { HERO_CONTENT } from '@/config/hero';
import { ENTRANCE_POLICY } from '@/components/motion/exhibition-entrance/config/entrancePolicy';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { GSAP_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Flagship asymmetric 12/8/4-column Swiss editorial hero section.
 * Coordinates its 5-stage entrance sequence with Prompt 03's BrandedEntrance
 * and applies desktop-only ScrollTrigger parallax within a safe crop buffer.
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();
  const [imageError, setImageError] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const photoFrameRef = useRef<HTMLDivElement>(null);
  const photoImgRef = useRef<HTMLImageElement>(null);
  const hasPlayedRef = useRef(false);

  // Stage 01-05 coordinated hero entrance choreography (~1.05s total)
  // Skipped when the full cinematic exhibition entrance runs so visitors never
  // sit through two consecutive full-screen reveals (`settled-under-mask`).
  useEffect(() => {
    const hero = heroRef.current;
    if (
      !hero ||
      prefersReducedMotion ||
      !hasEntranceSettled ||
      hasPlayedRef.current ||
      (ENTRANCE_POLICY.enabled && !ENTRANCE_POLICY.legacyFallback)
    ) {
      return;
    }

    hasPlayedRef.current = true;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const metaItems = hero.querySelectorAll<HTMLElement>('[data-hero-meta]');
      const metaRule = hero.querySelector<HTMLElement>('[data-hero-rule]');
      const headlineLines = hero.querySelectorAll<HTMLElement>('[data-hero-line]');
      const photoMask = hero.querySelector<HTMLElement>('[data-hero-photo-mask]');
      const photoInner = hero.querySelector<HTMLElement>('[data-hero-photo-inner]');
      const geoMark = hero.querySelector<HTMLElement>('[data-hero-geo]');
      const supporting = hero.querySelectorAll<HTMLElement>('[data-hero-support]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      // Stage 01 — Editorial metadata & divider
      tl.fromTo(
        metaItems,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.05, clearProps: 'transform,opacity' },
        0,
      )
        .fromTo(
          metaRule,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.56, ease: GSAP_EASE.panel, clearProps: 'transform' },
          0.04,
        )
        // Stage 02 — Masked line-by-line headline reveals
        .fromTo(
          headlineLines,
          { yPercent: 106, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: isMobile ? 0.52 : 0.68,
            stagger: isMobile ? 0.065 : 0.08,
            clearProps: 'transform,opacity',
          },
          0.1,
        )
        // Stage 03 — Photograph clip-path mask reveal + restrained scale settle
        .fromTo(
          photoMask,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: isMobile ? 0.6 : 0.82,
            ease: GSAP_EASE.panel,
            clearProps: 'clipPath',
          },
          isMobile ? 0.28 : 0.18,
        );

      if (photoInner) {
        tl.fromTo(
          photoInner,
          { scale: 1.05 },
          { scale: 1, duration: isMobile ? 0.65 : 0.9, ease: GSAP_EASE.content, clearProps: 'transform' },
          isMobile ? 0.28 : 0.18,
        );
      }

      // Stage 04 — Signature geometric mark settle
      if (geoMark) {
        tl.fromTo(
          geoMark,
          { scale: 0.72, rotate: -38, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.56, clearProps: 'transform,opacity' },
          0.42,
        );
      }

      // Stage 05 — Supporting copy & CTA group
      tl.fromTo(
        supporting,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.52, stagger: 0.07, clearProps: 'transform,opacity' },
        isMobile ? 0.26 : 0.36,
      );
    }, hero);

    return () => ctx.revert();
  }, [hasEntranceSettled, prefersReducedMotion]);

  // Controlled desktop-only ScrollTrigger parallax (28px travel inside safe crop buffer)
  useEffect(() => {
    const hero = heroRef.current;
    const img = photoImgRef.current;
    const frame = photoFrameRef.current;
    if (!hero || !img || !frame || imageError) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        img,
        { y: -26, scale: 1.08 },
        {
          y: 26,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });

    return () => mm.revert();
  }, [imageError]);

  return (
    <section
      ref={heroRef}
      data-surface="ivory"
      aria-labelledby="hero-headline"
      className="relative w-full bg-ivory text-navy surface-paper overflow-x-clip"
    >
      <Container className="pt-6 pb-12 sm:pt-7 sm:pb-14 md:pt-8 md:pb-16 lg:pt-9 lg:pb-20">
        {/* SLEEK TOP WORDMARK ROW */}
        <div className="relative pb-4 sm:pb-5 mb-8 md:mb-10 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-8 gap-y-2.5">
            <div data-hero-meta className="min-w-0">
              <p
                className="m-0 font-display font-bold uppercase leading-none tracking-[-0.04em] text-[clamp(1.25rem,0.95rem+1.35vw,2.125rem)]"
                aria-label={`${HERO_CONTENT.brand.institution} ${HERO_CONTENT.brand.name} ${HERO_CONTENT.brand.year}`}
              >
                <span className="text-navy">{HERO_CONTENT.brand.institution}</span>{' '}
                <span className="text-[var(--palette-orange-active)]">{HERO_CONTENT.brand.name}</span>{' '}
                <span className="text-transparent type-tabular [-webkit-text-stroke:0.85px_var(--palette-navy)] sm:[-webkit-text-stroke:1.2px_var(--palette-navy)]">
                  {HERO_CONTENT.brand.year}
                </span>
              </p>
            </div>

            <div
              data-hero-meta
              className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-0.5 sm:justify-end sm:text-right type-label type-tabular text-slate-ink"
            >
              <span>{HERO_CONTENT.dateStatus}</span>
              <span aria-hidden="true" className="hidden sm:inline text-orange">
                •
              </span>
              <span className="text-navy font-semibold">{HERO_CONTENT.venue}</span>
            </div>
          </div>

          <span
            data-hero-rule
            aria-hidden="true"
            className="block absolute inset-x-0 bottom-0 h-px bg-navy/20"
          />
          <span
            data-hero-rule
            aria-hidden="true"
            className="hidden sm:block absolute left-0 bottom-0 h-[1.5px] w-16 bg-orange"
          />
        </div>

        {/* MAIN ASYMMETRIC COMPOSITION
            Desktop (12 cols): 7 cols headline+intro+CTA / 5 cols portrait photo
            Tablet (8 cols):   headline spans 8 cols / 4 cols intro+CTA + 4 cols photo
            Mobile (4 cols):   metadata -> headline -> intro -> CTAs -> photo -> caption */}
        <div className="editorial-grid items-start gap-y-10 lg:gap-y-0">
          {/* TYPOGRAPHY & SUPPORTING CONTENT */}
          <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col justify-between min-w-0 lg:pr-6">
            {/* Oversized 3-line Editorial H1 */}
            <div className="relative">
              {/* Restrained geometric mark floating cleanly in unused desktop space */}
              <div
                data-hero-geo
                aria-hidden="true"
                className="hidden lg:flex items-center justify-center absolute top-3 right-6 xl:right-12 pointer-events-none"
              >
                <CircularOutline
                  size={76}
                  color="rgba(16, 27, 53, 0.16)"
                  strokeWidth={1.25}
                />
                <OrangeAsterisk
                  size={28}
                  strokeWidth={2.5}
                  className="absolute"
                />
              </div>

              <h1
                id="hero-headline"
                className="m-0 font-display font-bold text-navy leading-[0.94] tracking-[-0.04em] text-[clamp(2.875rem,0.9rem+7.8vw,9.25rem)]"
              >
                <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                  <span data-hero-line className="inline-block">
                    {HERO_CONTENT.headline.line1}
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                  <span
                    data-hero-line
                    className="inline-block type-editorial-italic font-normal text-red tracking-[-0.025em] leading-[0.96] md:pl-[0.45em]"
                  >
                    {HERO_CONTENT.headline.line2Emphasis}
                  </span>
                </span>
                <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                  <span data-hero-line className="inline-block">
                    {HERO_CONTENT.headline.line3}
                  </span>
                </span>
              </h1>
            </div>

            {/* Desktop Supporting Intro & CTAs */}
            <div className="hidden lg:flex flex-col gap-7 pt-12 xl:pt-14 max-w-xl">
              <p
                data-hero-support
                className="font-sans text-[1.125rem] leading-[1.6] text-slate-ink max-w-[42ch]"
              >
                {HERO_CONTENT.introduction}
              </p>

              <div data-hero-support className="flex flex-wrap items-center gap-7">
                <VisitButton
                  to={HERO_CONTENT.primaryCta.to}
                  label={HERO_CONTENT.primaryCta.label}
                  className="min-h-[54px] px-7 py-3.5 text-[0.9375rem]"
                />
                <TextLink
                  to={HERO_CONTENT.secondaryCta.to}
                  showArrow
                  className="text-[0.9375rem] font-semibold"
                >
                  {HERO_CONTENT.secondaryCta.label}
                </TextLink>
              </div>
            </div>
          </div>

          {/* TABLET-ONLY INTRO & CTAs (paired symmetrically beside photo) */}
          <div className="hidden md:flex lg:hidden col-span-4 flex-col justify-end gap-6 pt-2 self-end">
            <div className="flex items-center gap-3">
              <OrangeAsterisk size={18} strokeWidth={2.5} />
              <span className="h-px flex-1 bg-navy/20" aria-hidden="true" />
            </div>
            <p
              data-hero-support
              className="font-sans text-[1.0625rem] leading-[1.6] text-slate-ink"
            >
              {HERO_CONTENT.introduction}
            </p>
            <div data-hero-support className="flex flex-wrap items-center gap-5 pt-1">
              <VisitButton
                to={HERO_CONTENT.primaryCta.to}
                label={HERO_CONTENT.primaryCta.label}
                className="min-h-[50px] px-6 py-3"
              />
              <TextLink
                to={HERO_CONTENT.secondaryCta.to}
                showArrow
                className="text-[0.9375rem] font-semibold"
              >
                {HERO_CONTENT.secondaryCta.label}
              </TextLink>
            </div>
          </div>

          {/* MOBILE-ONLY INTRO & CTAs (above photograph per mobile reading order) */}
          <div className="flex md:hidden col-span-4 flex-col gap-5">
            <p
              data-hero-support
              className="font-sans text-[0.9375rem] leading-[1.6] text-slate-ink max-w-[38ch]"
            >
              {HERO_CONTENT.introduction}
            </p>
            <div data-hero-support className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <VisitButton
                to={HERO_CONTENT.primaryCta.to}
                label={HERO_CONTENT.primaryCta.label}
                className="min-h-[48px] px-5 py-3 text-[0.9375rem]"
              />
              <TextLink
                to={HERO_CONTENT.secondaryCta.to}
                showArrow
                className="text-[0.9375rem] font-semibold"
              >
                {HERO_CONTENT.secondaryCta.label}
              </TextLink>
            </div>
          </div>

          {/* HERO PHOTOGRAPH (4/5 documentary portrait crop) */}
          <div className="col-span-4 md:col-span-4 lg:col-span-5 min-w-0">
            <figure className="m-0 flex flex-col gap-3">
              <div
                ref={photoFrameRef}
                data-hero-photo-mask
                className="relative w-full aspect-[4/5] overflow-hidden rounded-none border border-navy/20 bg-ivory-subtle"
              >
                {!imageError ? (
                  <div data-hero-photo-inner className="h-full w-full will-change-transform">
                    <img
                      ref={photoImgRef}
                      src={HERO_CONTENT.media.src}
                      alt={HERO_CONTENT.media.alt}
                      width={HERO_CONTENT.media.width}
                      height={HERO_CONTENT.media.height}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover object-[50%_28%] will-change-transform"
                    />
                  </div>
                ) : (
                  <ImageFrame
                    aspect="4/5"
                    placeholderLabel={HERO_CONTENT.media.caption}
                    className="border-0 h-full"
                  />
                )}
              </div>

              <ImageCaption
                figure={HERO_CONTENT.media.figureNumber}
                credit={HERO_CONTENT.media.credit}
              >
                {HERO_CONTENT.media.caption}
              </ImageCaption>
            </figure>
          </div>
        </div>
      </Container>
    </section>
  );
}
