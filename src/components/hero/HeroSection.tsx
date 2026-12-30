import { Link } from 'react-router-dom';
import { EVENT } from '@/config/event';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Container,
  InnovathonBrandLockup,
  PaperTexture,
} from '@/components';
import { ResonanceFieldFallback, type ResonancePointerState } from '@/components/motion/resonance-field';
import { ENGINEERING_INTRO_CONFIG } from '@/config/engineeringIntro';
import { HERO_CONTENT } from '@/config/hero';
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
 * Bold left-aligned editorial typography & RRGI TECHEXPO brand lockup floating
 * over the full-bleed, interactive `Resonance Field` kinetic wave background,
 * anchored by the printed `KineticMarquee` exhibition ribbon.
 */
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { hasEntranceSettled, isEntranceActive } = useRouteTransition();
  const mountHadEntranceRef = useRef(isEntranceActive);

  const heroRef = useRef<HTMLElement>(null);
  const filmTriggerRef = useRef<HTMLButtonElement>(null);
  const [filmOpen, setFilmOpen] = useState(false);
  const pointerRef = useRef<ResonancePointerState>({
    nx: 0,
    ny: 0,
    inside: false,
    clickSeq: 0,
    clickNx: 0,
    clickNy: 0,
  });
  const hasPlayedRef = useRef(false);
  const hasFullFilm = Boolean(
    ENGINEERING_INTRO_CONFIG.hasAvailableMedia &&
      ENGINEERING_INTRO_CONFIG.sources.full.desktopMp4,
  );

  const handleHeroPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    pointerRef.current.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    pointerRef.current.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    pointerRef.current.inside = true;
  }, []);

  const handleHeroPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    pointerRef.current.clickNx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    pointerRef.current.clickNy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    pointerRef.current.clickSeq = (pointerRef.current.clickSeq ?? 0) + 1;
    if (e.pointerType !== 'touch') {
      pointerRef.current.inside = true;
    }
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    pointerRef.current.inside = false;
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
  }, []);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    // On first-visit preloader playback, keep Hero settled under the sliding
    // gateway mask so parting doors reveal crisp content immediately with zero
    // delayed pop-in or double entrance. On direct visits (return/reload), play
    // a concise choreographed entrance before first paint (zero flash).
    if (
      !hero ||
      prefersReducedMotion ||
      !hasEntranceSettled ||
      hasPlayedRef.current ||
      mountHadEntranceRef.current
    ) {
      return;
    }

    hasPlayedRef.current = true;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    const ctx = gsap.context(() => {
      const headlineLines = hero.querySelectorAll<HTMLElement>('[data-hero-line]');
      const desc = hero.querySelectorAll<HTMLElement>('[data-hero-desc]');
      const primary = hero.querySelectorAll<HTMLElement>('[data-hero-primary]');
      const secondary = hero.querySelectorAll<HTMLElement>('[data-hero-secondary]');
      const supporting = hero.querySelectorAll<HTMLElement>('[data-hero-support]');

      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });
      tl.fromTo(
        headlineLines,
        { yPercent: 104, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.52 : 0.68,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        0,
      )
        .fromTo(
          desc,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.52, clearProps: 'transform,opacity' },
          0.1,
        )
        .fromTo(
          primary,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.44, clearProps: 'transform,opacity' },
          0.18,
        )
        .fromTo(
          secondary,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.44, clearProps: 'transform,opacity' },
          0.24,
        )
        .fromTo(
          supporting,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.46, stagger: 0.05, clearProps: 'transform,opacity' },
          0.32,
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
      onPointerDown={handleHeroPointerDown}
      onPointerLeave={handleHeroPointerLeave}
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      <PaperTexture tone="light" />

      {/* Full-bleed faded interactive waveform piston background */}
      <div className="relative w-full overflow-hidden">
        <div className="absolute inset-0 opacity-65">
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

        {/* Foreground Editorial Branding, Bold Headline & Actions over the waveform pistons */}
        <Container className="relative z-10 pointer-events-none py-10 max-sm:pb-[4.75rem] sm:py-14 md:py-20 lg:py-24 max-[960px]:[@media(max-height:460px)]:py-6 min-h-[min(74svh,640px)] md:min-h-[min(78vh,680px)] max-[960px]:[@media(max-height:460px)]:min-h-0 flex items-center">
          <div className="min-w-0 max-w-3xl">
            <div data-hero-support className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-3 mb-5 sm:mb-7">
              <InnovathonBrandLockup
                institution="RRGI"
                name="TECHEXPO"
                year=""
                descriptor="Annual Showcase"
                size="masthead"
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-navy/85 border-l-2 border-orange pl-3.5">
                <span>{EVENT.venue}</span>
                <span className="border-l border-navy/35 pl-3">{EVENT.date}</span>
              </div>
            </div>
            <h1
              id="hero-headline"
              className="m-0 font-display font-black text-navy leading-[0.95] md:leading-[0.92] tracking-[-0.04em] md:tracking-[-0.045em] text-[clamp(2.25rem,0.25rem+9.2vw,3.25rem)] md:text-[clamp(3.25rem,7.5vw,7.75rem)] max-[960px]:[@media(max-height:460px)]:text-[2.5rem]"
            >
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <span data-hero-line className="inline-block font-black">
                  {HERO_CONTENT.headline.line1}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.04em] -mt-[0.04em]">
                <span
                  data-hero-line
                  className="inline-block type-editorial-italic font-bold text-red tracking-[-0.025em] leading-[0.96] md:pl-[0.42em]"
                  style={{ fontWeight: 700 }}
                >
                  {HERO_CONTENT.headline.line2Emphasis}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                <span data-hero-line className="inline-block font-black">
                  {HERO_CONTENT.headline.line3}
                </span>
              </span>
            </h1>

            <div className="flex flex-col gap-4 pt-5 md:pt-7 max-w-xl pointer-events-auto">
              <p
                data-hero-desc
                className="type-body md:text-[1.125rem] leading-[1.6] text-navy/80 max-w-[44ch] m-0"
              >
                {HERO_CONTENT.introduction}
              </p>

              <div className="grid grid-cols-2 gap-2 sm:max-w-[25rem]">
                <Link
                  data-hero-primary
                  to={HERO_CONTENT.primaryCta.to}
                  className="inline-flex items-center justify-center text-center bg-orange text-navy min-h-12 px-1 py-2 text-[clamp(.75rem,3.6vw,.9375rem)] font-semibold no-underline hover:bg-orange-hover active:scale-[0.985] transition-[background-color,transform] duration-[var(--duration-button)] ease-[var(--ease-entrance)]"
                >
                  {HERO_CONTENT.primaryCta.label}
                </Link>
                <Link
                  data-hero-secondary
                  to={HERO_CONTENT.secondaryCta.to}
                  className="inline-flex items-center justify-center text-center border border-navy text-navy min-h-12 px-1 py-2 text-[clamp(.75rem,3.6vw,.9375rem)] font-semibold no-underline hover:bg-navy hover:text-ivory active:scale-[0.985] transition-[background-color,color,transform] duration-[var(--duration-button)] ease-[var(--ease-entrance)]"
                >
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
