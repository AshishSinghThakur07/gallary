import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import { INTERNAL_SCENE_TOKENS } from './exhibitionVisualTokens';
import { StaticSceneFallback } from './StaticSceneFallback';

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

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export interface ScrollSceneControllerProps {
  /** Scene content mounted inside R3F `<Canvas>`. */
  children: ReactNode;
  cameraPosition?: readonly [number, number, number];
  cameraFov?: number;
  frameloop?: 'always' | 'demand';
  fallbackTitle: string;
  fallbackContent?: ReactNode;
  fallbackVariant?: 'pavilion' | 'miniature' | 'stall' | 'booklet';
  ariaLabel?: string;
  className?: string;
}

/**
 * Visibility-gated lazy WebGL container for internal sections.
 * Mounts R3F `<Canvas>` strictly while the section intersects (or nears) the
 * viewport, preventing multiple simultaneous off-screen GPU contexts and
 * automatically serving StaticSceneFallback under reduced-motion or no-WebGL.
 */
export function ScrollSceneController({
  children,
  cameraPosition = [6.8, 4.2, 8.2],
  cameraFov = 38,
  frameloop = 'always',
  fallbackTitle,
  fallbackContent,
  fallbackVariant = 'pavilion',
  ariaLabel,
  className,
}: ScrollSceneControllerProps) {
  const prefersReduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [webglOk] = useState(() => detectWebGL());

  useEffect(() => {
    const el = hostRef.current;
    if (!el || prefersReduced || !webglOk) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '180px 0px 180px 0px', threshold: 0.01 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [prefersReduced, webglOk]);

  const fallback = fallbackContent ?? (
    <StaticSceneFallback title={fallbackTitle} variant={fallbackVariant} />
  );

  return (
    <div
      ref={hostRef}
      role="img"
      aria-label={ariaLabel ?? fallbackTitle}
      className={cn(
        'relative w-full h-full overflow-hidden',
        className,
      )}
      style={{ backgroundColor: INTERNAL_SCENE_TOKENS.palette.deepNavy }}
    >
      {!prefersReduced && webglOk && inView && !contextLost ? (
        <InternalCanvasBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <Canvas
              frameloop={frameloop}
              dpr={[1, 1.75]}
              shadows="percentage"
              camera={{
                position: [cameraPosition[0], cameraPosition[1], cameraPosition[2]],
                fov: cameraFov,
                near: 0.2,
                far: 80,
              }}
              gl={{
                antialias: true,
                alpha: false,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: INTERNAL_SCENE_TOKENS.lighting.exposure,
              }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                  setContextLost(true);
                });
              }}
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              {children}
            </Canvas>
          </Suspense>
        </InternalCanvasBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
