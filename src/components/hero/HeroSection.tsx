import { lazy, useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { ResonanceFieldFallback, type ResonancePointerState } from '@/components/motion/resonance-field';
import { EVENT } from '@/config/event';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import './hero.css';

const ResonanceFieldViewer = lazy(() =>
  import('@/components/motion/resonance-field/ResonanceFieldViewer'),
);

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const { hasEntranceSettled } = useRouteTransition();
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
            <h1 id="hero-headline">
              <span className="hero-line hero-line-1">Ideas</span>
              <span className="hero-line hero-line-2">
                <em className="type-editorial-italic text-red">Beyond</em>
              </span>
              <span className="hero-line hero-line-3">Boundaries.</span>
            </h1>
            <p className="hero-desc">
              Student projects across
              <br />
              seven engineering disciplines.
            </p>
            <div className="hero-cta-wrap">
              <Link to="/#exhibition" className="hero-cta section-link">
                Explore themes <ArrowDownRight size={19} aria-hidden />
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
