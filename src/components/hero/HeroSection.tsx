import { Link } from 'react-router-dom';
import { PavilionGate } from './PavilionGate';
import { EVENT } from '@/config/event';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Container,
  PaperTexture,
} from '@/components';
import { ResonanceFieldFallback } from '@/components/motion/resonance-field';
import { ENGINEERING_INTRO_CONFIG } from '@/config/engineeringIntro';
import { HERO_CONTENT } from '@/config/hero';
import { ENTRANCE_POLICY } from '@/components/motion/exhibition-entrance/config/entrancePolicy';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { GSAP_EASE } from '@/lib/motion';
import { KineticMarquee } from './KineticMarquee';

const FullFilmDialog = lazy(() =>
  import('@/components/motion/engineering-journey/FullFilmDialog').then((m) => ({
    default: m.FullFilmDialog,
  })),
);

const ResonanceFieldViewer = lazy(() =>
  import('@/components/motion/resonance-field/ResonanceFieldViewer'),
);

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 01 (`#home`) — The Grand Entrance.
 * Monumental editorial typography floating over the full-bleed, softly faded
 * interactive `Resonance Field` kinetic wave background, anchored cleanly by
 * the printed `KineticMarquee` exhibition ribbon.
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();

  const heroRef = useRef<HTMLElement>(null);
  const filmTriggerRef = useRef<HTMLButtonElement>(null);
  const [filmOpen, setFilmOpen] = useState(false);
  const pointerRef = useRef({ nx: 0, ny: 0, inside: false });
  const hasPlayedRef = useRef(false);
  const hasFullFilm = Boolean(
    ENGINEERING_INTRO_CONFIG.hasAvailableMedia &&
      ENGINEERING_INTRO_CONFIG.sources.full.desktopMp4,
  );

  const handleHeroPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    pointerRef.current.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    pointerRef.current.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    pointerRef.current.inside = true;
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    pointerRef.current.inside = false;
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
  }, []);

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
      const headlineLines = hero.querySelectorAll<HTMLElement>('[data-hero-line]');
      const supporting = hero.querySelectorAll<HTMLElement>('[data-hero-support]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });
      tl.fromTo(
        headlineLines,
        { yPercent: 106, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.5 : 0.65,
          stagger: 0.07,
          clearProps: 'transform,opacity',
        },
        0,
      ).fromTo(
        supporting,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.48, stagger: 0.06, clearProps: 'transform,opacity' },
        0.18,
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
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      <PaperTexture tone="light" />

      {/* Full-bleed faded interactive kinetic sculpture background */}
      <div className="relative w-full overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <DeferredScene fallback={<ResonanceFieldFallback variant="background" />}>
            <ResonanceFieldViewer
              variant="background"
              externalPointerRef={pointerRef}
              className="absolute inset-0 w-full h-full overflow-hidden"
            />
          </DeferredScene>

          {/* Left-side ivory legibility fade scrim keeping headline contrast razor-sharp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                'linear-gradient(96deg, rgba(247,244,236,0.92) 0%, rgba(247,244,236,0.78) 32%, rgba(247,244,236,0.34) 60%, rgba(247,244,236,0.06) 86%, rgba(247,244,236,0.12) 100%)',
            }}
          />
          {/* Subtle top/bottom vertical feather into warm ivory */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{
              background:
                'linear-gradient(180deg, rgba(247,244,236,0.75) 0%, rgba(247,244,236,0) 20%, rgba(247,244,236,0) 80%, rgba(247,244,236,0.72) 100%)',
            }}
          />
        </div>

        {/* Foreground Editorial Headline & Actions floating cleanly over the faded wave */}
        <Container className="relative z-10 grid items-center gap-4 py-7 md:py-12 lg:py-16 md:grid-cols-[1.03fr_1fr]">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-5 text-xs sm:text-sm font-medium">
              <strong className="text-red max-sm:w-full">{EVENT.name}</strong>
              <span>{EVENT.venue}</span>
              <span className="border-l border-navy/40 pl-3">{EVENT.date}</span>
            </p>
            <h1
              id="hero-headline"
              className="m-0 font-display font-bold text-navy leading-[0.93] tracking-[-0.04em] text-[clamp(2.65rem,13vw,5rem)] md:text-[clamp(3rem,7.2vw,7.5rem)]"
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

            <div className="flex flex-col gap-4 pt-5 md:pt-7 max-w-xl pointer-events-auto">
              <p
                data-hero-support
                className="type-body md:text-[1.125rem] leading-[1.6] text-navy/80 max-w-[44ch] m-0"
              >
                {HERO_CONTENT.introduction}
              </p>

              <div data-hero-support className="grid grid-cols-2 gap-2 sm:max-w-[25rem]">
                <Link to={HERO_CONTENT.primaryCta.to}
                  className="inline-flex items-center justify-center text-center bg-orange text-navy min-h-12 px-1 py-2 text-[clamp(.75rem,3.6vw,.9375rem)] font-semibold no-underline hover:bg-orange-hover">
                  {HERO_CONTENT.primaryCta.label}
                </Link>
                <Link to={HERO_CONTENT.secondaryCta.to}
                  className="inline-flex items-center justify-center text-center border border-navy text-navy min-h-12 px-1 py-2 text-[clamp(.75rem,3.6vw,.9375rem)] font-semibold no-underline hover:bg-navy hover:text-ivory">
                  {HERO_CONTENT.secondaryCta.label}
                </Link>
                {hasFullFilm && (
                  <button
                    ref={filmTriggerRef}
                    type="button"
                    onClick={() => setFilmOpen(true)}
                    className="text-[0.9375rem] font-semibold text-navy underline underline-offset-4 hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange cursor-pointer"
                  >
                    Watch Full Film
                  </button>
                )}
              </div>
            </div>
          </div>
          <PavilionGate />
        </Container>
      </div>

      {hasFullFilm && filmOpen && (
        <Suspense fallback={null}>
          <FullFilmDialog
            open={filmOpen}
            onClose={() => setFilmOpen(false)}
            triggerRef={filmTriggerRef}
          />
        </Suspense>
      )}

      {/* Integrated Printed Exhibition Ribbon */}
      <div className="relative z-[1]">
        <KineticMarquee items={HERO_CONTENT.marqueeItems} variant="ribbon" />
      </div>
    </section>
  );
}
