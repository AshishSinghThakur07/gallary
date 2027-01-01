import { lazy, useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, Calendar, Layers, MapPin, Ticket } from 'lucide-react';
import { InnovathonEmblem } from '@/components/brand';
import { Container } from '@/components/layout';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { ResonanceFieldFallback, type ResonancePointerState } from '@/components/motion/resonance-field';
import { EVENT } from '@/config/event';
import { getVisibleSponsorsByCategory } from '@/config/sponsors';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import './hero.css';

const ResonanceFieldViewer = lazy(() =>
  import('@/components/motion/resonance-field/ResonanceFieldViewer'),
);

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const { hasEntranceSettled } = useRouteTransition();
  const hostPartner = getVisibleSponsorsByCategory('host-institution')[0];
  const mainPartner = getVisibleSponsorsByCategory('title-sponsor')[0];
  const mainConfirmed =
    mainPartner?.status === 'confirmed' && mainPartner.name !== 'Undisclosed';
  const pointerRef = useRef<ResonancePointerState>({
    nx: 0,
    ny: 0,
    inside: false,
    clickSeq: 0,
    clickNx: 0,
    clickNy: 0,
  });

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
    if (e.pointerType !== 'touch') pointerRef.current.inside = true;
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    pointerRef.current.inside = false;
    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      aria-labelledby="hero-headline"
      data-hero-settled={hasEntranceSettled ? 'true' : 'false'}
      onPointerMove={handleHeroPointerMove}
      onPointerDown={handleHeroPointerDown}
      onPointerLeave={handleHeroPointerLeave}
      className="relative w-full overflow-x-clip bg-ivory text-navy"
    >
      {/* Full-viewport edge-to-edge kinetic piston canvas */}
      <div className="hero-stage relative w-full overflow-hidden">
        <div className="absolute inset-0">
          <DeferredScene fallback={<ResonanceFieldFallback />}>
            <ResonanceFieldViewer externalPointerRef={pointerRef} />
          </DeferredScene>
          {/* Soft feathered ivory veil ONLY behind central typography — outer edges stay vivid */}
          <div
            aria-hidden="true"
            className="hero-veil pointer-events-none absolute inset-0 z-[3]"
          />
        </div>

        <Container className="hero-content relative z-10 pointer-events-none">
          <div className="hero-copy pointer-events-auto">
            <div
              className="hero-partner-strip"
              role="group"
              aria-label="Host institution and upcoming main partner"
            >
              <span className="hero-partner-item">
                {hostPartner?.logo ? (
                  <img
                    src={hostPartner.logo.src}
                    alt={hostPartner.logo.alt || hostPartner.name}
                    width={hostPartner.logo.width}
                    height={hostPartner.logo.height}
                    className="hero-partner-logo-img"
                  />
                ) : (
                  <InnovathonEmblem size={24} className="hero-partner-emblem" />
                )}
                <span className="hero-partner-rrgi font-brand text-brand-rrgi">
                  {hostPartner?.name ?? 'RRGI'}
                </span>
              </span>

              <span className="hero-partner-divider" aria-hidden="true" />

              <span className="hero-partner-item">
                {mainConfirmed && mainPartner.logo ? (
                  <img
                    src={mainPartner.logo.src}
                    alt={mainPartner.logo.alt || mainPartner.name}
                    width={mainPartner.logo.width}
                    height={mainPartner.logo.height}
                    className="hero-partner-logo-img"
                  />
                ) : (
                  <span className="hero-partner-slot" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
                      <path
                        d="M8 3.25v9.5M3.25 8h9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}
                <span className="hero-partner-meta">
                  <span className="hero-partner-label">
                    {mainConfirmed ? mainPartner.name : 'Main Partner'}
                  </span>
                  {!mainConfirmed && (
                    <span className="hero-partner-status">Coming soon</span>
                  )}
                </span>
              </span>
            </div>

            <h1 id="hero-headline">
              <span className="hero-line hero-line-1 font-brand text-brand-rrgi">RRGI</span>
              <span className="hero-line hero-line-2 font-brand">
                <span className="text-brand-tech">TECH</span>{' '}
                <span className="text-brand-expo">EXPO</span>
              </span>
              <span className="hero-line hero-line-year font-orbitron">2026</span>
              <span className="hero-line hero-line-3">
                Ideas <em className="type-editorial-italic text-red">Beyond</em> Boundaries.
              </span>
            </h1>
            <p className="hero-desc">
              Student engineering projects and live demonstrations
              <br className="hidden sm:inline" /> hosted by RRGI &amp; HACKLANCE across seven disciplines.
            </p>
            <p className="hero-desc-accent">
              <span className="hero-accent-rule" aria-hidden="true" />
              <span>Building prototypes, sharing research, and shaping what&apos;s next.</span>
              <span className="hero-accent-rule" aria-hidden="true" />
            </p>

            <div
              className="hero-spec-bar"
              role="list"
              aria-label="Exhibition quick facts"
            >
              <div role="listitem" className="hero-spec-cell">
                <span className="hero-spec-label">
                  <Calendar size={11} strokeWidth={2.2} className="text-[#2563EB]" aria-hidden="true" />
                  <span>01 · Dates</span>
                </span>
                <span className="hero-spec-value">
                  {EVENT.date === 'Announcing soon' ? 'Revealing Soon' : EVENT.date}
                </span>
              </div>

              <div role="listitem" className="hero-spec-cell">
                <span className="hero-spec-label">
                  <MapPin size={11} strokeWidth={2.2} className="text-[#F97316]" aria-hidden="true" />
                  <span>02 · Venue</span>
                </span>
                <span className="hero-spec-value">{EVENT.venue}</span>
              </div>

              <div role="listitem" className="hero-spec-cell">
                <span className="hero-spec-label">
                  <Ticket size={11} strokeWidth={2.2} className="text-[#2563EB]" aria-hidden="true" />
                  <span>03 · Access</span>
                </span>
                <span className="hero-spec-value">{EVENT.admission}</span>
              </div>

              <div role="listitem" className="hero-spec-cell">
                <span className="hero-spec-label">
                  <Layers size={11} strokeWidth={2.2} className="text-[#F97316]" aria-hidden="true" />
                  <span>04 · Scope</span>
                </span>
                <span className="hero-spec-value">7 Disciplines</span>
              </div>
            </div>

            <div className="hero-cta-wrap">
              <Link to="/#exhibition" className="hero-cta">
                <span>Explore themes</span>
                <span className="hero-cta-badge" aria-hidden="true">
                  <ArrowDownRight size={16} strokeWidth={2.3} />
                </span>
              </Link>
            </div>
          </div>
        </Container>
      </div>

      {/* Essential event details placed cleanly below the full-screen hero */}
      <Container className="relative z-10">
        <div className="hero-details">
          <p>Day 1 <strong>Online submissions</strong></p>
          <p>Day 2 <strong>Campus exhibition</strong></p>
          <p className="hidden md:block">{EVENT.venue} <strong>{EVENT.date}</strong></p>
        </div>
      </Container>
    </section>
  );
}
