import { Component, Suspense, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { useExhibitionVisibility } from '../exhibition/interactive/hooks/useExhibitionVisibility';
import { hasWebGLSupport } from '../exhibition/interactive/config/exhibitionQualityConfig';

interface SceneErrorState {
  hasError: boolean;
}

class InternalCanvasBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  SceneErrorState
> {
  state: SceneErrorState = { hasError: false };
  static getDerivedStateFromError(): SceneErrorState {
    return { hasError: true };
  }
  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface SceneProps {
  children: ReactNode;
  fallback: ReactNode;
  /** Shown while the lazy 3D scene chunk loads (before fallback errors or WebGL checks fail). */
  loadingFallback?: ReactNode;
  className?: string;
}

function VisibleScene({ children, fallback, loadingFallback }: SceneProps) {
  const [supported] = useState(hasWebGLSupport);
  if (!supported) return fallback;
  return (
    <InternalCanvasBoundary fallback={fallback}>
      <Suspense fallback={loadingFallback ?? fallback}>{children}</Suspense>
    </InternalCanvasBoundary>
  );
}

// Only render the lazy child after eligibility. Checking inside Canvas is
// too late because importing a stage already loads Three.js and its helpers.
// Once mounted, keep the WebGL scene alive across scroll excursions so loaded
// scenes never unmount, re-show loading spinners, or restart from frame 0;
// individual scenes pause GPU work offscreen via their own visibility observers.
export function DeferredScene({ children, fallback, loadingFallback, className }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();
  const shouldMount = useExhibitionVisibility(
    host,
    !reduced && hasEntranceSettled,
    '200px 0px 200px 0px',
    true,
  );

  return (
    <div ref={host} className={className ?? 'relative h-full w-full'}>
      {shouldMount ? (
        <VisibleScene fallback={fallback} loadingFallback={loadingFallback}>
          {children}
        </VisibleScene>
      ) : reduced ? (
        fallback
      ) : (
        loadingFallback ?? fallback
      )}
    </div>
  );
}
