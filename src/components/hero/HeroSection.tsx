import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Container,
  PaperTexture,
  SectionChapter,
  TextLink,
  VisitButton,
} from '@/components';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { StaticSceneFallback } from '@/components/internal-exhibition/StaticSceneFallback';
import { HERO_CONTENT } from '@/config/hero';
import { ENTRANCE_POLICY } from '@/components/motion/exhibition-entrance/config/entrancePolicy';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { GSAP_EASE } from '@/lib/motion';
import { KineticMarquee } from './KineticMarquee';

const HeroPavilionStage = lazy(() =>
  import('@/components/internal-exhibition/scenes/HeroPavilionScene'),
);

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 01 (`#home`) — The Grand Entrance.
 * Unifies the flagship asymmetric editorial hero AND the physical printed
 * KineticMarquee exhibition ribbon inside one semantic section landmark.
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();

  const heroRef = useRef<HTMLElement>(null);
  const hasPlayedRef = useRef(false);

  // Coordinated hero entrance skipped when the 10s 3D entrance plays (`settled-under-mask`)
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
      const headlineLines = hero.querySelectorAll<HTMLElement>('[data-hero-line]');
      const supporting = hero.querySelectorAll<HTMLElement>('[data-hero-support]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });
      tl.fromTo(
        metaItems,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, clearProps: 'transform,opacity' },
        0,
      )
        .fromTo(
          headlineLines,
          { yPercent: 106, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: isMobile ? 0.5 : 0.65,
            stagger: 0.07,
            clearProps: 'transform,opacity',
          },
          0.08,
        )
        .fromTo(
          supporting,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.48, stagger: 0.06, clearProps: 'transform,opacity' },
          0.26,
        );
    }, hero);

    return () => ctx.revert();
  }, [hasEntranceSettled, prefersReducedMotion]);

  return (
    <section
      ref={heroRef}
      id="home"
      data-surface="ivory"
      aria-labelledby="hero-headline"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      <PaperTexture tone="light" />

      <Container className="relative z-[1] pt-6 pb-10 sm:pt-7 sm:pb-12 md:pt-8 md:pb-14 lg:pt-9 lg:pb-16">
        {/* Top Catalogue Masthead Row */}
        <div className="relative pb-4 sm:pb-5 mb-8 md:mb-10 lg:mb-12 border-b border-navy/20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-x-8 gap-y-2.5">
            <div data-hero-meta className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <SectionChapter index="01" label="The Grand Entrance" />
              <span aria-hidden="true" className="hidden sm:inline text-navy/25">
                |
              </span>
              <p
                className="m-0 font-display font-bold uppercase leading-none tracking-[-0.03em] text-[clamp(1.05rem,0.9rem+0.7vw,1.5rem)]"
                aria-label={`${HERO_CONTENT.brand.institution} ${HERO_CONTENT.brand.name} ${HERO_CONTENT.brand.year}`}
              >
                <span className="text-navy">{HERO_CONTENT.brand.institution}</span>{' '}
                <span className="text-[var(--palette-orange-active)]">{HERO_CONTENT.brand.name}</span>{' '}
                <span className="type-tabular text-navy/75">{HERO_CONTENT.brand.year}</span>
              </p>
            </div>

            <div
              data-hero-meta
              className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:text-right type-label type-tabular text-slate-ink"
            >
              <span>{HERO_CONTENT.dateStatus}</span>
              <span aria-hidden="true" className="text-orange">
                •
              </span>
              <span className="text-navy font-semibold">{HERO_CONTENT.venue}</span>
            </div>
          </div>
          <span
            aria-hidden="true"
            className="hidden sm:block absolute left-0 bottom-[-1px] h-[2px] w-16 bg-orange"
          />
        </div>

        {/* Main Asymmetric Composition */}
        <div className="editorial-grid items-start gap-y-10 lg:gap-y-0">
          {/* LEFT — Editorial Headline & Actions */}
          <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col justify-between min-w-0 lg:pr-6">
            <div className="relative">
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
                    className="inline-block type-editorial-italic font-normal text-red tracking-[-0.025em] leading-[0.96] md:pl-[0.42em]"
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

            <div className="flex flex-col gap-6 pt-8 md:pt-10 lg:pt-12 max-w-xl">
              <p
                data-hero-support
                className="type-body md:text-[1.125rem] leading-[1.6] text-slate-ink max-w-[44ch] m-0"
              >
                {HERO_CONTENT.introduction}
              </p>

              <div data-hero-support className="flex flex-wrap items-center gap-x-7 gap-y-4">
                <VisitButton
                  to={HERO_CONTENT.primaryCta.to}
                  label={HERO_CONTENT.primaryCta.label}
                  className="min-h-[52px] px-7 py-3.5 text-[0.9375rem]"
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

          {/* RIGHT — Real-Time 3D Architectural Entrance Pavilion Stage */}
          <div className="col-span-4 md:col-span-8 lg:col-span-5 min-w-0">
            <PaperSceneFrame
              stampLabel="RRGI · 2026"
              stampSublabel="Main Entrance Pavilion"
              caption="Real-time conceptual entrance pavilion rendered in the exhibition's architectural visual language."
              tone="white"
              aspectClass="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[5/4]"
              foldedCorner
            >
              <Suspense
                fallback={
                  <StaticSceneFallback
                    title="RRGI Exhibition 2026 Pavilion"
                    variant="pavilion"
                  />
                }
              >
                <HeroPavilionStage />
              </Suspense>
            </PaperSceneFrame>
          </div>
        </div>
      </Container>

      {/* Integrated Printed Exhibition Ribbon (merged inside S01 #home) */}
      <div className="relative z-[1] mt-2">
        <KineticMarquee items={HERO_CONTENT.marqueeItems} variant="ribbon" />
      </div>
    </section>
  );
}
