import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getIllustrationDefinition, IllustrationFallback } from '@/components/engineering-illustrations';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EXHIBITION_THEMES } from './config/exhibitionThemes';
import type { ExhibitionTheme, ExhibitionThemeId } from './types/exhibition.types';

const MobileThemesCanvas = lazy(() => import('./MobileThemesCanvas'));
const Viewer = lazy(
  () => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'),
);

class CanvasErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  componentDidCatch(): void {
    this.props.onError();
  }
  render(): ReactNode {
    return this.state.hasError ? null : this.props.children;
  }
}

/**
 * Compact 2-column Swiss editorial mobile grid rendering all seven engineering
 * themes simultaneously as directly scrollable animated tiles backed by one
 * shared scissor-rendered WebGL context and instant SVG fallbacks.
 */
export function MobileEngineeringThemes() {
  const reducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Partial<Record<ExhibitionThemeId, HTMLDivElement | null>>>({});

  const [entered, setEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document === 'undefined' ? false : document.hidden,
  );
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [expanded, setExpanded] = useState<ExhibitionTheme | null>(null);

  useEffect(() => {
    const sync = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const vis = Boolean(entry?.isIntersecting);
        if (vis) setEntered(true);
        setInView(vis);
      },
      { rootMargin: '180px 0px 180px 0px', threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleFirstFrame = useCallback(() => setWebglReady(true), []);
  const handleFailed = useCallback(() => setWebglFailed(true), []);
  const canRenderWebGL = !reducedMotion && !webglFailed && entered;
  const shouldAnimate = canRenderWebGL && inView && !tabHidden && expanded === null;

  const expandedDef = expanded ? getIllustrationDefinition(expanded.id) : null;

  return (
    <div
      ref={gridRef}
      data-mobile-themes-grid=""
      data-revealed={entered ? 'true' : 'false'}
      data-webgl-ready={webglReady ? 'true' : 'false'}
      className="mobile-themes-grid relative"
    >
      {/* Seven independently visible & scrollable discipline tiles */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-5">
        {EXHIBITION_THEMES.map((theme, idx) => {
          const def = getIllustrationDefinition(theme.id)!;
          const isFeatured = idx === 0;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setExpanded(theme)}
              style={{ ['--tile-idx' as string]: idx }}
              className={`mobile-theme-tile group flex flex-col items-stretch text-left p-0 m-0 bg-transparent border-0 rounded-none cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2 active:scale-[0.985] transition-transform duration-150 ${
                isFeatured ? 'col-span-2' : 'col-span-1'
              }`}
              aria-label={`Open interactive ${theme.title} viewer`}
            >
              {/* Deep navy studio visual frame */}
              <div
                ref={(el) => {
                  stageRefs.current[theme.id] = el;
                }}
                data-theme-stage={theme.id}
                className={`relative w-full overflow-hidden rounded-none transition-[filter] duration-150 group-active:brightness-110 ${
                  isFeatured ? 'aspect-[2.2/1]' : 'aspect-[1.25/1]'
                }`}
                style={{
                  background:
                    'radial-gradient(ellipse at 34% 26%, #203451 0%, #14223B 54%, #101B35 100%)',
                }}
              >
                {/* Matching vector poster shown immediately; fades smoothly once shared WebGL paints */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{ opacity: webglReady && canRenderWebGL ? 0 : 1 }}
                >
                  <IllustrationFallback definition={def} mode="static" />
                </div>
              </div>

              {/* Minimal discipline label directly BELOW the visual (zero overlays/annotations) */}
              <span className="mt-0.5 min-h-[44px] px-0.5 flex items-center justify-between gap-2 font-display font-bold text-[0.9375rem] leading-tight tracking-[-0.02em] text-navy">
                <span className="truncate">{theme.shortTitle}</span>
                <ArrowUpRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="shrink-0 text-orange transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-active:translate-x-0.5 group-active:-translate-y-0.5"
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Single shared scissor-rendered WebGL canvas overlay (zero duplicate contexts) */}
      {canRenderWebGL && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
          <CanvasErrorBoundary onError={handleFailed}>
            <Suspense fallback={null}>
              <MobileThemesCanvas
                stageRefs={stageRefs}
                active={shouldAnimate}
                onFirstFrame={handleFirstFrame}
                onContextLost={handleFailed}
              />
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      )}

      {/* Expanded interactive viewer reusing AccessibleDialog + EngineeringIllustrationViewer */}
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
            <Suspense fallback={<IllustrationFallback definition={expandedDef} mode="static" />}>
              <Viewer definition={expandedDef} className="w-full my-auto text-navy" />
            </Suspense>
          </div>
        )}
      </AccessibleDialog>
    </div>
  );
}
