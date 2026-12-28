import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SectionHeader } from '@/components';
import {
  getIllustrationDefinition,
  IllustrationFallback,
  type IllustrationId,
} from '@/components/engineering-illustrations';
import { cn } from '@/lib/cn';
import { EXHIBITION_BRAND } from './config/exhibitionSceneConfig';
import { EXHIBITION_THEMES } from './config/exhibitionThemes';
import type { ExhibitionThemeId } from './types/exhibition.types';

const EngineeringIllustrationViewer = lazy(
  () => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'),
);

/**
 * RRGI EXHIBITION 2026 — Engineering Disciplines Section (`#exhibition`).
 * HG-01 Restored Scope: exclusively renders the seven individual 7.000s
 * engineering illustrations (`01–07`, default: `Computing & AI`) inside the
 * pixel-aligned twin architectural presentation frames. The unified
 * seven-discipline sculpture belongs solely to the homepage Hero (`Engineering Genesis`).
 */
export function InteractiveExhibition() {
  const [activeId, setActiveId] = useState<IllustrationId>('computing-ai');
  const mobileListRef = useRef<HTMLDivElement>(null);

  const activeDefinition = getIllustrationDefinition(activeId)!;

  useEffect(() => {
    const list = mobileListRef.current;
    if (!list) return;
    const btn = list.querySelector<HTMLButtonElement>(`[data-theme-pill="${activeId}"]`);
    // Scroll only the pill strip. Scrolling the entire document on mount
    // steals deep links and moves phone visitors past the hero.
    if (btn && list.clientWidth) {
      const offset = btn.getBoundingClientRect().left - list.getBoundingClientRect().left;
      list.scrollTo({ left: list.scrollLeft + offset + (btn.clientWidth - list.clientWidth) / 2 });
    }
  }, [activeId]);

  const handleSelectTheme = useCallback((id: ExhibitionThemeId) => {
    setActiveId(id as IllustrationId);
  }, []);

  const handleTabKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const idx = EXHIBITION_THEMES.findIndex((t) => t.id === activeId);
      const count = EXHIBITION_THEMES.length;
      let next: number;
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (idx + 1) % count; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (idx + count - 1) % count; break;
        case 'Home': next = 0; break;
        case 'End': next = count - 1; break;
        default: return;
      }
      e.preventDefault();
      handleSelectTheme(EXHIBITION_THEMES[next].id);
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    },
    [activeId, handleSelectTheme],
  );

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* SECTION HEADER (uniform Hero display scale) */}
      <SectionHeader
        eyebrow={EXHIBITION_BRAND.eyebrow}
        title="Engineering Disciplines"
        description={EXHIBITION_BRAND.description}
        headingId="explore-exhibition-heading"
      />

      {/* MOBILE / TABLET HORIZONTAL SEVEN-DISCIPLINE NAVIGATION (44px+ touch targets) */}
      <div
        ref={mobileListRef}
        role="tablist"
        aria-label="Engineering exhibition disciplines"
        onKeyDown={handleTabKeyDown}
        className="flex lg:hidden gap-2 overflow-x-auto pb-3 border-b border-ivory-rule -mx-[var(--grid-margin)] px-[var(--grid-margin)] snap-x snap-mandatory"
      >
        {EXHIBITION_THEMES.map((theme) => {
          const isSelected = activeId === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              role="tab"
              data-theme-pill={theme.id}
              tabIndex={isSelected ? 0 : -1}
              aria-controls="ie-panel"
              aria-selected={isSelected}
              onClick={() => handleSelectTheme(theme.id)}
              className={cn(
                'shrink-0 snap-center min-h-[44px] inline-flex items-center gap-2 px-4 py-2 border rounded-[2px] type-action type-tabular cursor-pointer whitespace-nowrap transition-colors duration-200',
                'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                isSelected
                  ? 'bg-navy text-ivory border-navy font-bold'
                  : 'bg-ivory text-navy border-navy/20 hover:border-navy',
              )}
            >
              <span className={isSelected ? 'text-orange' : 'text-red'}>
                {theme.code}
              </span>
              <span>{theme.title}</span>
            </button>
          );
        })}
      </div>

      {/* ROW 1 — ALIGNED TWIN ARCHITECTURAL FRAMES (exact matching top, header, footer & bottom lines) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT FRAME — Restored Seven-Discipline Directory (01–07) */}
        <div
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

          <div
            role="tablist"
            aria-label="Engineering exhibition disciplines directory"
            aria-orientation="vertical"
            onKeyDown={handleTabKeyDown}
            className="flex-1 flex flex-col divide-y divide-[#ECE9E2] min-h-0 mb-2"
          >
            {EXHIBITION_THEMES.map((theme) => {
              const isSelected = activeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="tab"
                  id={`ie-tab-${theme.id}`}
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  aria-controls="ie-panel"
                  aria-label={theme.accessibilityDescription}
                  onClick={() => handleSelectTheme(theme.id)}
                  className={cn(
                    'group relative flex-1 w-full flex items-center justify-between gap-3 px-3 text-left border-l-[3px] rounded-none cursor-pointer bg-transparent',
                    'transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-orange focus-visible:-outline-offset-2',
                    isSelected
                      ? 'border-l-orange bg-ivory/75 text-navy'
                      : 'border-l-transparent text-slate-ink hover:text-navy hover:bg-ivory/40',
                  )}
                >
                  <span className="flex items-baseline gap-3 min-w-0">
                    <span
                      className={cn(
                        'type-label type-tabular text-[0.75rem] shrink-0 transition-colors',
                        isSelected ? 'text-orange font-bold' : 'text-slate-ink group-hover:text-navy',
                      )}
                    >
                      {theme.code}
                    </span>
                    <span
                      className={cn(
                        'font-display leading-tight tracking-[-0.02em] text-[clamp(0.98rem,0.88rem+0.36vw,1.18rem)] transition-all duration-200 truncate',
                        isSelected ? 'font-bold text-navy' : 'font-medium text-navy/75 group-hover:text-navy',
                      )}
                    >
                      {theme.title}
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

          <p className="m-0 mt-auto pt-2.5 border-t border-[#ECE9E2] font-sans text-[0.75rem] leading-[1.5] text-[#59626E] shrink-0">
            Select any discipline to explore its dedicated 7-second showcase.
          </p>
        </div>

        {/* RIGHT FRAME — Single Persistent WebGL Engineering Illustration Viewer */}
        <div
          role="tabpanel"
          id="ie-panel"
          aria-label={activeDefinition.title}
          tabIndex={0}
          className="lg:col-span-8 flex flex-col min-w-0"
        >
          <DeferredScene
            className="flex flex-1 flex-col"
            fallback={
              <div
                className="flex-1 flex flex-col bg-white border border-t-white border-l-[#ECE9E2] border-r-[#D2CFC7] border-b-[#C5C0B5] rounded-[2px] p-3 sm:p-4 lg:p-[18px]"
                style={{ boxShadow: 'var(--shadow-paper-board)' }}
              >
                <div className="flex-1 aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-[2px] border border-[#B8BDC5]">
                  <IllustrationFallback definition={activeDefinition} mode="static" />
                </div>
              </div>
            }
          >
            <EngineeringIllustrationViewer
              className="flex-1 h-full"
              definition={activeDefinition}
              viewMode="discipline"
            />
          </DeferredScene>
        </div>
      </div>

      {/* ROW 2 — FULL-WIDTH DISCIPLINE INFORMATION & SEQUENCE BREAKDOWN */}
      <div className="pt-5 border-t border-ivory-rule flex flex-col gap-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="type-label type-tabular text-red font-bold">
              {activeDefinition.zoneCode} / 07
            </span>
            <span aria-hidden="true" className="h-px w-4 bg-navy/25 self-center" />
            <span className="font-sans text-[0.75rem] font-medium text-[#59626E]">
              {activeDefinition.subtitle}
            </span>
          </div>
          <span className="font-sans text-[0.6875rem] font-medium type-tabular text-[#59626E]">
            {activeDefinition.durationSec.toFixed(1)}s loop
          </span>
        </div>

        <h3
          className="m-0 font-bold text-navy text-[clamp(1.25rem,1.05rem+0.7vw,1.625rem)] leading-[1.2] tracking-[-0.025em]"
          style={{ fontFamily: 'var(--font-heading-arch)' }}
        >
          {activeDefinition.title}
        </h3>

        <p className="m-0 font-sans text-[0.9375rem] text-slate-ink leading-[1.6] max-w-[68ch]">
          {activeDefinition.description}
        </p>

        <details className="mt-1 border-t border-[#E4E0D8] pt-2.5">
          <summary className="font-sans text-[0.75rem] font-semibold text-navy/85 cursor-pointer select-none hover:text-navy min-h-[36px] flex items-center">
            Sequence breakdown ({activeDefinition.stages.length} stages)
          </summary>
          <ol className="m-0 mt-2 pl-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 font-sans text-[0.8125rem] text-slate-ink leading-[1.5]">
            {activeDefinition.stages.map((stage) => (
              <li key={stage.id}>
                <span className="font-semibold text-navy type-tabular">
                  {stage.startSec.toFixed(2)}–{stage.endSec.toFixed(2)}s
                </span>{' '}
                <span className="font-medium text-navy">{stage.shortLabel}:</span>{' '}
                {stage.summary}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </div>
  );
}
