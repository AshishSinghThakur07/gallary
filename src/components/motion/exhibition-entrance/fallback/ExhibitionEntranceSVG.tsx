import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import {
  EntranceTransition,
  type TransitionHandoffHandle,
} from '../transition/EntranceTransition';
import type {
  BrandingExitRefs,
  TransitionCompletionReason,
  TransitionPhase,
} from '../types/transition.types';
import {
  EntranceBranding,
  type BrandingHandoffHandle,
} from '../ui/EntranceBranding';
import type { SVGEntranceController } from './animation/svgEntranceTimeline';
import {
  SVG_SCENE_CONFIG,
  type SvgEntranceStage,
} from './config/svgSceneConfig';
import { SVGExhibitionScene } from './SVGExhibitionScene';

export interface ExhibitionEntranceSVGProps {
  /** Auto-plays the complete SVG + AN-12 Branding + AN-13 Transition sequence. */
  autoPlay?: boolean;
  /** Playback speed multiplier (e.g. 0.28 for slow dev inspection). */
  timeScale?: number;
  /** Respects reduced-motion preference or dev override. */
  reducedMotion?: boolean;
  /** Shows optional verified tagline from MENU_EDITORIAL_META.statement. */
  showTagline?: boolean;
  /** Equivalent lifecycle callbacks mirroring the primary 3D entrance. */
  onReady?: () => void;
  onStageChange?: (stage: SvgEntranceStage) => void;
  onTransitionPhaseChange?: (phase: TransitionPhase) => void;
  onComplete?: (reason: TransitionCompletionReason) => void;
  onControllerReady?: (controller: SVGEntranceController | null) => void;
  className?: string;
}

/**
 * Standalone, zero-WebGL exhibition entrance orchestrating:
 * 1. Lightweight isometric SVG exhibition assembly (`SVGExhibitionScene`)
 * 2. Reused official HTML wordmark (`EntranceBranding` from AN-12)
 * 3. Reused architectural sliding-gateway reveal (`EntranceTransition` from AN-13)
 *
 * Notice zero "Fallback" or "Low graphics" badges are displayed publicly, and
 * zero Three.js modules are imported directly or indirectly.
 */
export function ExhibitionEntranceSVG({
  autoPlay = false,
  timeScale = 1,
  reducedMotion = false,
  showTagline = false,
  onReady,
  onStageChange,
  onTransitionPhaseChange,
  onComplete,
  onControllerReady,
  className,
}: ExhibitionEntranceSVGProps) {
  const [svgConcealed, setSvgConcealed] = useState(false);
  const [brandingRefs, setBrandingRefs] = useState<BrandingExitRefs | null>(null);
  const [brandingSlot, setBrandingSlot] = useState<gsap.core.Timeline | null>(null);
  const [transitionSlot, setTransitionSlot] = useState<gsap.core.Timeline | null>(null);

  const svgCtrlRef = useRef<SVGEntranceController | null>(null);
  const readyFiredRef = useRef(false);

  const handleSvgReady = useCallback(
    (controller: SVGEntranceController | null) => {
      svgCtrlRef.current = controller;
      onControllerReady?.(controller);

      if (controller && !readyFiredRef.current) {
        readyFiredRef.current = true;
        onReady?.();
      }
    },
    [onControllerReady, onReady],
  );

  const handleBrandingReady = useCallback((handle: BrandingHandoffHandle | null) => {
    setBrandingSlot(handle?.timeline ?? null);
    setBrandingRefs(
      handle
        ? {
            root: handle.rootRef.current,
            wordmark: handle.wordmarkRef.current,
            accent: handle.accentRef.current,
          }
        : null,
    );
  }, []);

  const handleTransitionReady = useCallback((handle: TransitionHandoffHandle | null) => {
    setTransitionSlot(handle?.timeline ?? null);
  }, []);

  // Attach shared AN-12 branding & AN-13 transition slots cleanly and detach on swap/unmount
  useEffect(() => {
    const ctrl = svgCtrlRef.current;
    if (!ctrl) return;
    const tl = ctrl.timeline;
    if (brandingSlot) {
      tl.add(brandingSlot, SVG_SCENE_CONFIG.timing.branding.start);
    }
    if (transitionSlot) {
      tl.add(transitionSlot, SVG_SCENE_CONFIG.timing.transition.start);
    }
    return () => {
      if (brandingSlot) tl.remove(brandingSlot);
      if (transitionSlot) tl.remove(transitionSlot);
    };
  }, [brandingSlot, transitionSlot]);

  return (
    <div
      data-entrance-mode="SVG"
      className={cn('relative w-full h-full overflow-hidden', className)}
    >
      <div
        className={cn(
          'absolute inset-0',
          svgConcealed ? 'invisible opacity-0 pointer-events-none' : 'visible opacity-100',
        )}
      >
        <SVGExhibitionScene
          autoPlay={autoPlay}
          timeScale={timeScale}
          onStageChange={onStageChange}
          onControllerReady={handleSvgReady}
          onComplete={() => onComplete?.(reducedMotion ? 'reduced-motion' : 'normal')}
        />
      </div>

      <EntranceBranding
        showTagline={showTagline}
        forceReducedMotion={reducedMotion}
        onControllerReady={handleBrandingReady}
      />

      <EntranceTransition
        brandingRefs={brandingRefs}
        reducedMotion={reducedMotion}
        onPhaseChange={onTransitionPhaseChange}
        onCanvasConcealedChange={setSvgConcealed}
        onControllerReady={handleTransitionReady}
      />
    </div>
  );
}
