import { lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { getIllustrationDefinition, IllustrationFallback } from '@/components/engineering-illustrations';
import {
  preloadAllIllustrationScenes,
  preloadIllustrationScene,
} from '@/components/engineering-illustrations/controller/illustrationPreloader';
import { CHAPTER } from '@/config/event';
import { cn } from '@/lib/cn';
import { EXHIBITION_THEMES as zones } from './config/exhibitionThemes';

const Viewer = lazy(
  () => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'),
);

/**
 * Section 03 (`#exhibition`) — Engineering Disciplines.
 * Twin pixel-aligned architectural frames:
 *   - Left  (4 cols): All seven disciplines (01–07), evenly stretched & left-aligned
 *   - Right (8 cols): Clean gesture-only 3D simulation viewer (zero visible buttons,
 *     hold to pause, double-tap/click to fullscreen, plays one complete loop per visit/switch)
 */
export function InteractiveExhibition() {
  const [index, setIndex] = useState<number>(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const active = zones[index];
  const definition = getIllustrationDefinition(active.id)!;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      preloadAllIllustrationScenes();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          preloadAllIllustrationScenes();
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px 600px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const rail = stripRef.current;
    const selected = rail?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!rail || !selected) return;
    const dx = selected.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    rail.scrollLeft += dx + (selected.offsetWidth - rail.clientWidth) / 2;
  }, [index]);

  return (
    <div ref={sectionRef} className="flex flex-col">
      <span className="type-label text-red">{CHAPTER.exhibition} / Exhibition hall</span>
      <h2 id="explore-exhibition-heading" className="type-directory mt-3 mb-3">
        Engineering disciplines
      </h2>
      <p className="type-body text-slate-ink mb-6 max-w-[60ch]">
        Choose a discipline on the left. Hold on the simulation to pause, or double-tap to view fullscreen.
      </p>

      {/* Mobile / tablet horizontal strip */}
      <div
        ref={stripRef}
        role="group"
        aria-label="Choose a discipline"
        className="flex lg:hidden gap-2 overflow-x-auto pb-3 mb-4 border-b border-ivory-rule"
      >
        {zones.map((zone, i) => {
          const isSelected = index === i;
          return (
            <button
              type="button"
              key={zone.id}
              aria-pressed={isSelected}
              onMouseEnter={() => preloadIllustrationScene(zone.id)}
              onFocus={() => preloadIllustrationScene(zone.id)}
              onClick={() => setIndex(i)}
              className={cn(
                'shrink-0 min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 border rounded-[2px] type-label type-tabular cursor-pointer whitespace-nowrap transition-colors',
                isSelected
                  ? 'bg-navy text-ivory border-navy font-bold'
                  : 'bg-white text-navy border-navy/20 hover:border-navy',
              )}
            >
              <span className={isSelected ? 'text-orange' : 'text-red'}>{zone.code}</span>
              <span>{zone.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Twin Pixel-Aligned Architectural Frames (exact matching top, header rule & bottom edges) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* LEFT FRAME — 7 Disciplines stretching full height */}
        <nav
          aria-label="Seven engineering disciplines"
          className={cn(
            'hidden lg:flex lg:col-span-4 flex-col bg-white border rounded-[2px] p-3 sm:p-4 lg:p-[18px] min-w-0',
            'border-t-white border-l-[#ECE9E2] border-r-[#D2CFC7] border-b-[#C5C0B5]',
          )}
          style={{ boxShadow: 'var(--shadow-paper-board)' }}
        >
          <div className="flex items-center justify-between gap-3 pb-2.5 mb-3 border-b border-[#E4E0D8] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span aria-hidden="true" className="block w-1.5 h-4 bg-orange shrink-0" />
              <span className="font-sans font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-navy truncate">
                INDEX 01–07 / DIRECTORY
              </span>
            </div>
            <span className="font-sans font-medium uppercase text-[0.6875rem] tracking-[0.12em] text-[#59626E] shrink-0">
              7 ZONES
            </span>
          </div>

          <div className="flex-1 flex flex-col divide-y divide-[#ECE9E2] min-h-0">
            {zones.map((zone, i) => {
              const isSelected = index === i;
              return (
                <button
                  key={zone.id}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => preloadIllustrationScene(zone.id)}
                  onFocus={() => preloadIllustrationScene(zone.id)}
                  onClick={() => setIndex(i)}
                  className={cn(
                    'group flex-1 w-full flex items-center justify-between gap-3 px-3 py-3 text-left border-0 border-l-[3px] rounded-none cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-orange focus-visible:-outline-offset-2',
                    isSelected
                      ? 'border-l-orange bg-navy text-ivory font-semibold'
                      : 'border-l-transparent bg-transparent text-slate-ink hover:text-navy hover:bg-ivory/60',
                  )}
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span
                      className={cn(
                        'type-label type-tabular text-[0.75rem] shrink-0',
                        isSelected ? 'text-orange font-bold' : 'text-slate-ink group-hover:text-navy',
                      )}
                    >
                      {zone.code}
                    </span>
                    <span
                      className={cn(
                        'font-display text-[0.98rem] leading-tight truncate',
                        isSelected ? 'text-ivory font-bold' : 'text-navy/80 group-hover:text-navy font-medium',
                      )}
                    >
                      {zone.title}
                    </span>
                  </span>
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 transition-transform duration-200',
                      isSelected
                        ? 'text-orange translate-x-0.5'
                        : 'text-navy/25 group-hover:text-navy group-hover:translate-x-0.5',
                    )}
                  />
                </button>
              );
            })}
          </div>
        </nav>

        {/* RIGHT FRAME — Clean Gesture-Only 3D Simulation */}
        <div className="lg:col-span-8 flex flex-col min-w-0">
          <DeferredScene
            className="flex-1 flex flex-col w-full"
            fallback={
              <div
                className="flex-1 flex flex-col bg-white border border-t-white border-l-[#ECE9E2] border-r-[#D2CFC7] border-b-[#C5C0B5] rounded-[2px] p-3 sm:p-4 lg:p-[18px]"
                style={{ boxShadow: 'var(--shadow-paper-board)' }}
              >
                <div className="flex-1 aspect-[16/10] overflow-hidden rounded-[2px] border border-[#B8BDC5]">
                  <IllustrationFallback definition={definition} mode="loading" />
                </div>
              </div>
            }
          >
            <Viewer
              className="flex-1 h-full"
              definition={definition}
              minimal
            />
          </DeferredScene>
        </div>
      </div>
    </div>
  );
}
