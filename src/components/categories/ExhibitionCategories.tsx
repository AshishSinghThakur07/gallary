import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  Container,
  PaperEdge,
  PaperTexture,
  SectionChapter,
} from '@/components';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { StaticSceneFallback } from '@/components/internal-exhibition/StaticSceneFallback';
import {
  CATEGORIES_INTRO,
  EXHIBITION_CATEGORIES,
} from '@/config/categories';
import { cn } from '@/lib/cn';

const CategoryStallsStage = lazy(() =>
  import('@/components/internal-exhibition/scenes/CategoryStallsScene'),
);

/**
 * Section 03 (`#exhibition`) — Explore the Exhibition.
 * Single shared interactive 3D exhibition hall containing six genuinely
 * distinct department stalls (`Science`, `Technology`, `Mathematics`,
 * `Creative Arts`, `Environment`, `Culture & Heritage`). Selecting any zone
 * smoothly glides the shared camera straight to that stall.
 */
export function ExhibitionCategories() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = EXHIBITION_CATEGORIES[activeIndex] ?? EXHIBITION_CATEGORIES[0];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % EXHIBITION_CATEGORIES.length);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + EXHIBITION_CATEGORIES.length) % EXHIBITION_CATEGORIES.length,
      );
    }
  };

  return (
    <section
      id="exhibition"
      data-surface="white"
      aria-labelledby="explore-exhibition-heading"
      className="relative w-full bg-white text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      {/* S02 -> S03 Layered Deckled Paper Edge */}
      <PaperEdge
        variant="layered"
        fill="var(--palette-white)"
        backFill="var(--palette-ivory)"
        layerFill="#E6E0D3"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container className="relative z-[1]" as="div">
        <div style={{ paddingBlock: 'var(--section-space)' }}>
          {/* INTRO HEADER */}
          <div className="editorial-grid items-end gap-y-5 pb-10 border-b border-navy/20">
            <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-4 min-w-0">
              <SectionChapter index="03" label="Explore the Exhibition" />
              <h2
                id="explore-exhibition-heading"
                className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.2vw,5.5rem)]"
              >
                {CATEGORIES_INTRO.heading.line1}{' '}
                <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                  {CATEGORIES_INTRO.heading.line2Emphasis}
                </span>
                {CATEGORIES_INTRO.heading.line2Rest}
              </h2>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2 lg:items-end lg:text-right">
              <p className="type-body text-slate-ink max-w-sm lg:ml-auto m-0">
                {CATEGORIES_INTRO.description}
              </p>
            </div>
          </div>

          {/* MOBILE & TABLET HORIZONTAL ZONE TABS */}
          <div
            role="tablist"
            aria-label="Exhibition zones"
            onKeyDown={handleKeyDown}
            className="flex lg:hidden gap-2 overflow-x-auto py-5 border-b border-ivory-rule -mx-[var(--grid-margin)] px-[var(--grid-margin)]"
          >
            {EXHIBITION_CATEGORIES.map((cat, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'shrink-0 px-3.5 py-2 border rounded-none type-label type-tabular cursor-pointer transition-colors whitespace-nowrap',
                    selected
                      ? 'bg-navy text-ivory border-navy'
                      : 'bg-ivory text-navy border-navy/20 hover:border-navy',
                  )}
                >
                  <span className={selected ? 'text-orange mr-1.5' : 'text-red mr-1.5'}>
                    {cat.index}
                  </span>
                  {cat.title}
                </button>
              );
            })}
          </div>

          {/* DESKTOP INTERACTIVE WALKTHROUGH + SINGLE SHARED 3D HALL */}
          <div className="editorial-grid items-start gap-y-10 pt-8 lg:pt-12">
            {/* LEFT — Six Numbered Zone Selectors */}
            <div
              role="tablist"
              aria-label="Exhibition zones directory"
              aria-orientation="vertical"
              onKeyDown={handleKeyDown}
              className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-28 flex-col divide-y divide-ivory-rule border-y border-navy/20"
            >
              {EXHIBITION_CATEGORIES.map((cat, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    id={`zone-tab-${cat.id}`}
                    aria-selected={selected}
                    aria-controls={`zone-panel-${cat.id}`}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      'group w-full flex items-baseline justify-between gap-4 py-4 px-3 text-left border-l-[3px] rounded-none cursor-pointer transition-colors bg-transparent',
                      selected
                        ? 'border-l-orange bg-ivory/75 text-navy'
                        : 'border-l-transparent text-slate-ink hover:text-navy hover:bg-ivory/40',
                    )}
                  >
                    <span className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={cn(
                          'type-label type-tabular shrink-0',
                          selected ? 'text-orange font-bold' : 'text-slate-ink',
                        )}
                      >
                        {cat.index}
                      </span>
                      <span className="font-display font-semibold text-[clamp(1.15rem,0.95rem+0.7vw,1.5rem)] tracking-[-0.02em] leading-tight">
                        {cat.title}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0 transition-transform duration-200',
                        selected
                          ? 'text-orange translate-x-0.5 -translate-y-0.5'
                          : 'text-navy/30 group-hover:text-navy',
                      )}
                    />
                  </button>
                );
              })}
            </div>

            {/* RIGHT — Single Shared 3D Hall + Active Stall Details */}
            <div
              role="tabpanel"
              id={`zone-panel-${active.id}`}
              aria-labelledby={`zone-tab-${active.id}`}
              className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5 min-w-0"
            >
              <PaperSceneFrame
                stampLabel={active.media.figureNumber}
                stampSublabel="Interactive 3D Stall"
                caption="Select any zone tab to glide the camera directly across the six-stall exhibition hall."
                tone="ivory"
                aspectClass="aspect-[16/10]"
                foldedCorner
              >
                <Suspense
                  fallback={
                    <StaticSceneFallback
                      title={active.title}
                      subtitle={active.media.figureNumber}
                      variant="stall"
                    />
                  }
                >
                  <CategoryStallsStage activeIndex={activeIndex} />
                </Suspense>
              </PaperSceneFrame>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2 border-t border-ivory-rule">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <span className="type-label type-tabular text-red">
                    {active.index} / 06 — RRGI Exhibition 2026
                  </span>
                  <h3 className="m-0 font-display font-bold text-navy text-[clamp(1.75rem,1.25rem+1.6vw,2.75rem)] leading-[1.04] tracking-[-0.03em]">
                    {active.title}
                  </h3>
                  <p className="type-body text-slate-ink leading-[1.65] m-0">
                    {active.description}
                  </p>
                </div>

                <Link
                  to={active.to}
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-2.5 bg-navy text-ivory border border-navy hover:bg-orange hover:text-navy transition-colors rounded-none font-sans font-semibold text-[0.875rem] no-underline shrink-0 whitespace-nowrap"
                >
                  <span>{active.ctaLabel}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
