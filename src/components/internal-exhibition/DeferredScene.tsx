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
  className?: string;
}

function VisibleScene({ children, fallback }: SceneProps) {
  const [supported] = useState(hasWebGLSupport);
  if (!supported) return fallback;
  return (
    <InternalCanvasBoundary fallback={fallback}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </InternalCanvasBoundary>
  );
}

// Only render the lazy child after eligibility. Checking inside Canvas is
// too late because importing a stage already loads Three.js and its helpers.
export function DeferredScene({ children, fallback, className }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { hasEntranceSettled } = useRouteTransition();
  const visible = useExhibitionVisibility(host, !reduced && hasEntranceSettled);
  return (
    <div ref={host} className={className ?? 'relative h-full w-full'}>
      {visible ? <VisibleScene fallback={fallback}>{children}</VisibleScene> : fallback}
    </div>
  );
}
