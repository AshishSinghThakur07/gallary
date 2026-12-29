import { lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight, CircleHelp, Grid2X2, Maximize2, Minimize2, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { getIllustrationDefinition, IllustrationFallback, type IllustrationId } from '@/components/engineering-illustrations';
import { ILLUSTRATION_ANNOTATIONS } from '@/components/engineering-illustrations/annotations/annotationConfig';
import { CHAPTER } from '@/config/event';
import { ALL_PROJECTS } from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EXHIBITION_THEMES as zones } from './config/exhibitionThemes';
import { StallStudy } from './StallStudy';
import './hall.css';

const Viewer = lazy(() => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'));

// Editorial connections to online projects, independent of physical stall assignments.
const related: Record<IllustrationId, string[]> = {
  'computing-ai': ['autonomous-rover-platform'],
  'robotics-mechatronics': ['autonomous-rover-platform', 'solar-prototype-study'],
  'mechanical-engineering': ['solar-prototype-study', 'autonomous-rover-platform'],
  'electronics-communication': ['autonomous-rover-platform', 'solar-prototype-study'],
  'civil-engineering': ['spatial-proportion-pavilion', 'heritage-craft-archive'],
  'biotechnology-healthcare': ['hydroponic-water-loop'],
  'energy-sustainability': ['solar-prototype-study', 'hydroponic-water-loop'],
};

type Tour = 'off' | 'running' | 'paused';

export function InteractiveExhibition() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState<number | null>(null);
  const [tour, setTour] = useState<Tour>('off');
  const [help, setHelp] = useState(false);
  const [large, setLarge] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [component, setComponent] = useState(0);
  const seekRef = useRef<((seconds: number) => void) | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const expandTrigger = useRef<HTMLButtonElement>(null);
  const active = index === null ? null : zones[index];
  const definition = active && getIllustrationDefinition(active.id);
  const parts = definition ? ILLUSTRATION_ANNOTATIONS[definition.id] : [];

  function select(next: number | null, mode: Tour = 'off') {
    setIndex(next);
    setComponent(0);
    setTour(mode);
  }

  useEffect(() => {
    const rail = strip.current;
    const selected = rail?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!rail || !selected) return;
    const dx = selected.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    rail.scrollLeft += dx + (selected.offsetWidth - rail.clientWidth) / 2;
  }, [index, large]);

  useEffect(() => {
    if (tour !== 'running' || reduced || help || index === null) return;
    let timer: number;
    const run = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (index === zones.length - 1) {
          setTour('off');
        } else {
          setIndex(index + 1);
          setComponent(0);
        }
      }, 12000);
    };
    run();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setTour('paused');
    });
    if (host.current) observer.observe(host.current);
    document.addEventListener('visibilitychange', run);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', run);
    };
  }, [tour, reduced, help, index]);

  useEffect(() => {
    const sync = () => {
      const showing = document.fullscreenElement === host.current;
      setLarge(showing);
      if (showing) expandTrigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || help || !host.current || document.fullscreenElement !== host.current) return;
      event.preventDefault();
      void document.exitFullscreen();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [help]);

  const expanded = large || fallback;
  const previouslyExpanded = useRef(false);
  useEffect(() => {
    if (previouslyExpanded.current && !expanded) expandTrigger.current?.focus({ preventScroll: true });
    previouslyExpanded.current = expanded;
  }, [expanded]);

  function enterZone(i: number, mode: Tour = 'off') {
    select(i, mode);
    requestAnimationFrame(() => {
      const hall = strip.current;
      if (hall && hall.getBoundingClientRect().top < (expanded ? 0 : 80)) {
        hall.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      heading.current?.focus({ preventScroll: true });
    });
  }

  function returnToHall() {
    select(null);
    requestAnimationFrame(() => {
      const stall = map.current?.querySelectorAll('button')[index ?? 0];
      if (!stall) return;
      stall.focus({ preventScroll: true });
      stall.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  }

  async function expand() {
    if (document.fullscreenElement === host.current) {
      await document.exitFullscreen();
      return;
    }
    if (fallback) {
      setFallback(false);
      return;
    }
    try {
      await host.current!.requestFullscreen();
    } catch {
      setFallback(true);
    }
  }

  const pauseTour = () => { if (tour === 'running') setTour('paused'); };
  const toolbar = (
    <div className="hall-tools" role="group" aria-label="Exhibition controls">
      <button type="button" onClick={() => enterZone(0, reduced ? 'paused' : 'running')}>
        <Route size={16} aria-hidden /> Guided tour
      </button>
      <button type="button" onClick={returnToHall} aria-pressed={index === null}>
        <Grid2X2 size={16} aria-hidden /> Hall view
      </button>
      <button type="button" onClick={() => setHelp(true)}><CircleHelp size={16} aria-hidden /> Help</button>
      <button ref={expandTrigger} type="button" onClick={expand}>
        {expanded ? <Minimize2 size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
        {expanded ? 'Exit fullscreen' : 'Fullscreen'}
      </button>
    </div>
  );

  const content = (
    <div className="hall">
      {index !== null && (
        <div className="hall-strip" ref={strip} role="group" aria-label="Choose a discipline">
          {zones.map((zone, i) => (
            <button type="button" key={zone.id} aria-pressed={index === i} onClick={() => select(i)}>
              {zone.code} · {zone.shortTitle}
            </button>
          ))}
        </div>
      )}
      {tour !== 'off' && index !== null && (
        <div className="hall-tour">
          <strong role="status">Tour {index + 1} of {zones.length}</strong>
          <button type="button" disabled={!index} onClick={() => select(index - 1, tour)}>Previous</button>
          {!reduced && <button type="button" onClick={() => setTour(tour === 'running' ? 'paused' : 'running')}>
            {tour === 'running' ? 'Pause tour' : 'Resume tour'}
          </button>}
          <button type="button" onClick={() => index === zones.length - 1 ? returnToHall() : select(index + 1, tour)}>
            {index === zones.length - 1 ? 'Finish tour' : 'Next'}
          </button>
        </div>
      )}
      <div className="hall-main">
        {!active || !definition ? (
          <div ref={map} className="hall-map" role="group" aria-label="Seven-discipline exhibition map">
            {zones.map((zone, i) => (
              <button type="button" key={zone.id} onClick={() => enterZone(i)}>
                <span className="hall-index">{zone.code}<ArrowRight size={17} aria-hidden /></span>
                <strong>{zone.title}</strong>
                <span>{getIllustrationDefinition(zone.id)?.subtitle}</span>
              </button>
            ))}
            <span aria-hidden className="hall-aisle">Central aisle</span>
          </div>
        ) : (
          <div className="grid min-w-0 gap-5 lg:grid-cols-[1.55fr_1fr]">
            <div className="min-w-0" onClickCapture={pauseTour} onInputCapture={pauseTour} onKeyDownCapture={pauseTour}>
              <h3 ref={heading} tabIndex={-1} className="text-xl sm:text-2xl font-display font-bold mb-2">
                {definition.title}
              </h3>
              <DeferredScene className="w-full"
                fallback={<div className="aspect-[16/10]"><IllustrationFallback definition={definition} /></div>}>
                <Viewer definition={definition} onExpand={expand} seekRef={seekRef} />
              </DeferredScene>
              <StallStudy key={definition.id} id={definition.id} seekRef={seekRef} reduced={reduced} />
            </div>
            <aside className="hall-info">
              <span className="type-label text-red">{definition.zoneCode} · {definition.durationSec}s demo</span>
              <h4 className="font-display text-2xl font-semibold mt-2">{definition.subtitle}</h4>
              <p className="my-3">{definition.description}</p>
              <h5 className="font-bold">Explore components</h5>
              <div className="flex gap-1 flex-wrap my-2">
                {parts.map((part, i) => (
                  <button type="button" key={part.id} aria-pressed={component === i}
                    onClick={() => { pauseTour(); setComponent(i); }}>
                    {part.title}
                  </button>
                ))}
              </div>
              <p aria-live="polite" className="border-l-2 border-orange pl-3 my-3">
                {parts[component]?.description ?? parts[component]?.title}
              </p>
              <details onToggle={e => { if (e.currentTarget.open) pauseTour(); }}>
                <summary className="py-3 cursor-pointer font-semibold">Sequence breakdown</summary>
                {definition.stages.map(stage => (
                  <p key={stage.id} className="my-2"><strong>{stage.startSec}s · {stage.shortLabel}</strong> {stage.summary}</p>
                ))}
              </details>
              <h5 className="font-bold pt-3 border-t border-navy/20">Related projects</h5>
              {ALL_PROJECTS.filter(p => related[definition.id].includes(p.id)).map(p => (
                <Link key={p.id} to={p.to} className="flex gap-2 items-center min-h-11 text-navy underline underline-offset-4">
                  {p.title} <ArrowRight size={15} aria-hidden />
                </Link>
              ))}
            </aside>
          </div>
        )}
      </div>
      {toolbar}
      <AccessibleDialog open={help} onClose={() => setHelp(false)} title="Explore the hall">
        <p>Choose a numbered discipline to inspect its model. Select a component to read how it works. Hall view brings back all seven disciplines.</p>
        <p className="mt-4">Use Previous and Next to move through the tour. With reduced motion, the tour advances only when you choose Next.</p>
        <p className="mt-4">When a 3D demo is available, drag the timeline to pause and inspect a moment. Open View options to change speed, orbit or zoom. Press Escape to close this panel or exit fullscreen.</p>
      </AccessibleDialog>
    </div>
  );

  return (
    <>
      <span className="type-label text-red">{CHAPTER.exhibition} / Exhibition hall</span>
      <h2 id="explore-exhibition-heading" className="type-directory mt-3 mb-4">Engineering disciplines</h2>
      <p className="type-body text-slate-ink mb-6">Choose a numbered discipline to explore the model, its components and related student projects.</p>
      <div ref={host} className="hall-host">
        {fallback ? (
          <AccessibleDialog open fullscreen title="Exhibition hall" onClose={() => setFallback(false)}>
            <div className="w-full overflow-y-auto p-3 bg-white text-navy">{content}</div>
          </AccessibleDialog>
        ) : content}
      </div>
    </>
  );
}
