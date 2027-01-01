import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { getIllustrationDefinition, IllustrationFallback } from '@/components/engineering-illustrations';
import { ILLUSTRATION_PALETTE } from '@/components/engineering-illustrations/config/illustrationConfig';
import { hasWebGLSupport } from '@/components/exhibition/interactive/config/exhibitionQualityConfig';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { SceneSpinner } from '@/components/utility/SceneSpinner';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EXHIBITION_THEMES } from './config/exhibitionThemes';
import type { ExhibitionTheme, ExhibitionThemeId } from './types/exhibition.types';

const Viewer = lazy(
  () => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'),
);

/** Cap live mobile WebGL contexts so iOS Safari / Android Chrome never evict contexts. */
const MAX_ACTIVE_VIEWERS = 2;

/**
 * Full-detail mobile showcase displaying every engineering discipline (`ZONE 01`–`ZONE 07`)
 * with the exact same studio card framing, dark rounded square viewport, top-left badge,
 * full detailed 3D scene, and live component annotations seen in the expanded viewer.
 *
 * Uses an IntersectionObserver-managed pool of at most 2 concurrent live WebGL viewers
 * (suspended while the fullscreen interactive dialog is open) so mobile GPUs stay smooth
 * and never hit WebGL context limits. Tapping any card opens the full interactive controls.
 */
export function MobileEngineeringThemes() {
  const reducedMotion = useReducedMotion();
  const cardRefs = useRef<Partial<Record<ExhibitionThemeId, HTMLButtonElement | null>>>({});
  const ratiosRef = useRef<Partial<Record<ExhibitionThemeId, number>>>({});

  const [webglSupported] = useState(hasWebGLSupport);
  const [activeIds, setActiveIds] = useState<readonly ExhibitionThemeId[]>(() => [
    EXHIBITION_THEMES[0].id,
  ]);
  const [expanded, setExpanded] = useState<ExhibitionTheme | null>(null);

  useEffect(() => {
    if (reducedMotion || !webglSupported || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const pickActive = () => {
      const ranked = EXHIBITION_THEMES
        .map((t) => ({ id: t.id, ratio: ratiosRef.current[t.id] ?? 0 }))
        .filter((item) => item.ratio > 0)
        .sort((a, b) => b.ratio - a.ratio)
        .slice(0, MAX_ACTIVE_VIEWERS)
        .map((item) => item.id);

      if (ranked.length === 0) return;
      setActiveIds((prev) => {
        if (prev.length === ranked.length && prev.every((id, i) => id === ranked[i])) {
          return prev;
        }
        return ranked;
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute('data-theme-card') as ExhibitionThemeId | null;
          if (!id) continue;
          ratiosRef.current[id] = entry.isIntersecting ? entry.intersectionRatio : 0;
        }
        pickActive();
      },
      {
        rootMargin: '40px 0px 40px 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const theme of EXHIBITION_THEMES) {
      const el = cardRefs.current[theme.id];
      if (el) io.observe(el);
    }

    return () => io.disconnect();
  }, [reducedMotion, webglSupported]);

  const expandedDef = expanded ? getIllustrationDefinition(expanded.id) : null;

  return (
    <div data-mobile-themes-grid="" className="mobile-themes-grid relative">
      <div className="flex flex-col gap-5">
        {EXHIBITION_THEMES.map((theme) => {
          const def = getIllustrationDefinition(theme.id)!;
          const isLive =
            !reducedMotion &&
            webglSupported &&
            expanded === null &&
            activeIds.includes(theme.id);

          return (
            <button
              key={theme.id}
              ref={(el) => {
                cardRefs.current[theme.id] = el;
              }}
              data-theme-card={theme.id}
              data-theme-stage={theme.id}
              type="button"
              onClick={() => setExpanded(theme)}
              aria-label={`Open interactive ${theme.title} viewer`}
              className="w-full p-0 m-0 bg-transparent border-0 text-left cursor-pointer rounded-[var(--radius-xl)] focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 active:scale-[0.99] transition-transform duration-150"
            >
              {isLive ? (
                <div className="pointer-events-none">
                  <Suspense
                    fallback={
                      <StaticZoneCard
                        theme={theme}
                        subtitle={def.subtitle}
                        reducedMotion={false}
                        def={def}
                      />
                    }
                  >
                    <Viewer
                      definition={def}
                      cardPreview
                      className="w-full text-navy"
                    />
                  </Suspense>
                </div>
              ) : (
                <StaticZoneCard
                  theme={theme}
                  subtitle={def.subtitle}
                  reducedMotion={reducedMotion || !webglSupported}
                  def={def}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Expanded interactive viewer with full playback, timeline, orbit, zoom, and labels */}
      <AccessibleDialog
        open={expanded !== null && expandedDef !== null}
        onClose={() => setExpanded(null)}
        title={expanded?.title ?? ''}
        closeLabel="Close interactive viewer"
        fullscreen
      >
        {expanded && expandedDef && (
          <div
            data-surface="ivory"
            className="w-full h-full flex flex-col p-3 sm:p-5 overflow-y-auto text-navy"
          >
            <Suspense
              fallback={
                <div className="w-full aspect-square my-auto rounded-[var(--radius-lg)] overflow-hidden">
                  <SceneSpinner
                    discipline={expanded.id}
                    label={`Loading ${expanded.title} viewer`}
                  />
                </div>
              }
            >
              <Viewer definition={expandedDef} className="w-full my-auto text-navy" />
            </Suspense>
          </div>
        )}
      </AccessibleDialog>
    </div>
  );
}

function StaticZoneCard({
  theme,
  subtitle,
  reducedMotion,
  def,
}: {
  theme: ExhibitionTheme;
  subtitle: string;
  reducedMotion: boolean;
  def: NonNullable<ReturnType<typeof getIllustrationDefinition>>;
}) {
  return (
    <figure
      className="m-0 flex flex-col bg-white border border-navy/10 rounded-[var(--radius-xl)] p-3"
      style={{ boxShadow: 'var(--shadow-soft)' }}
    >
      <div className="flex items-center justify-between gap-3 pb-2.5 mb-3 border-b border-[#E4E0D8] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span aria-hidden="true" className="block w-1.5 h-4 bg-orange shrink-0" />
          <span className="font-sans font-semibold uppercase text-[0.6875rem] tracking-[0.12em] text-navy truncate">
            {def.zoneCode} / {theme.title}
          </span>
        </div>
      </div>

      <div
        className="relative w-full aspect-square overflow-hidden rounded-[var(--radius-lg)] border border-navy/10"
        style={{ backgroundColor: ILLUSTRATION_PALETTE.bgOuter }}
      >
        {reducedMotion ? (
          <IllustrationFallback definition={def} mode="static" />
        ) : (
          <SceneSpinner
            discipline={theme.id}
            label={`Loading ${theme.title} animation`}
          />
        )}

        <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex flex-col gap-0.5 px-2.5 py-1.5 bg-[#101827]/72 border border-[#F7F4EC]/16 rounded-[2px] backdrop-blur-sm">
          <span className="font-sans font-semibold uppercase text-[0.625rem] tracking-[0.14em] text-[#FF8500]">
            {theme.title}
          </span>
          <span className="font-sans font-medium text-[0.75rem] text-[#F7F4EC]/92 leading-tight">
            {subtitle}
          </span>
        </div>
      </div>
    </figure>
  );
}
