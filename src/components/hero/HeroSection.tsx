import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { ResonanceFieldFallback } from '@/components/motion/resonance-field';
import { ENGINEERING_INTRO_CONFIG } from '@/config/engineeringIntro';
import { EVENT } from '@/config/event';
import './hero.css';

const FullFilmDialog = lazy(() =>
  import('@/components/motion/engineering-journey/FullFilmDialog').then((m) => ({
    default: m.FullFilmDialog,
  })),
);
const ResonanceFieldViewer = lazy(() =>
  import('@/components/motion/resonance-field/ResonanceFieldViewer'),
);

export function HeroSection() {
  const filmTriggerRef = useRef<HTMLButtonElement>(null);
  const [filmOpen, setFilmOpen] = useState(false);
  const hasFilm = ENGINEERING_INTRO_CONFIG.hasAvailableMedia && ENGINEERING_INTRO_CONFIG.sources.full.desktopMp4;

  return (
    <section id="home" aria-labelledby="hero-headline">
      <Container>
        <div className="hero-spread">
          <div className="hero-copy">
            <h1 id="hero-headline">
              Ideas<br />
              <em className="type-editorial-italic text-red">Beyond</em><br />
              Boundaries.
            </h1>
            <p>Student projects across seven engineering disciplines.</p>
            <Link to="/#exhibition" className="section-link">
              Explore themes <ArrowDownRight size={20} aria-hidden />
            </Link>
            {hasFilm && (
              <button ref={filmTriggerRef} className="section-link ml-5" onClick={() => setFilmOpen(true)}>
                Watch film
              </button>
            )}
          </div>
          <div className="hero-sculpture">
            <DeferredScene fallback={<ResonanceFieldFallback />}>
              <ResonanceFieldViewer />
            </DeferredScene>
          </div>
        </div>
        <div className="hero-details">
          <p>Day 1 <strong>Online submissions</strong></p>
          <p>Day 2 <strong>Campus exhibition</strong></p>
          <p className="hidden md:block">{EVENT.venue} <strong>{EVENT.date}</strong></p>
        </div>
      </Container>
      {hasFilm && filmOpen && (
        <Suspense fallback={null}>
          <FullFilmDialog open={filmOpen} onClose={() => setFilmOpen(false)} triggerRef={filmTriggerRef} />
        </Suspense>
      )}
    </section>
  );
}
