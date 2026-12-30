import { useLayoutEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import {
  createSvgEntranceTimeline,
  type SVGEntranceController,
} from './animation/svgEntranceTimeline';
import {
  SVG_SCENE_CONFIG,
  type SvgEntranceStage,
} from './config/svgSceneConfig';
import { SVGExhibitionLayers } from './scene/SVGExhibitionLayers';

export interface SVGExhibitionSceneProps {
  /** Auto-plays the lightweight SVG sequence upon mount. */
  autoPlay?: boolean;
  /** Starts immediately in settled architectural composition. */
  startCompleted?: boolean;
  /** Speed multiplier (e.g. 0.28 for slow dev inspection). */
  timeScale?: number;
  /** Fired on meaningful stage transitions. */
  onStageChange?: (stage: SvgEntranceStage) => void;
  /** Fired once the SVG scene timeline reaches completion. */
  onComplete?: () => void;
  /** Exposes timeline controller handle to parent host or dev inspector. */
  onControllerReady?: (controller: SVGEntranceController | null) => void;
  className?: string;
}

/**
 * Pure isometric SVG exhibition scene wrapper (zero Three.js / WebGL).
 * Decorative semantics (`aria-hidden="true"`), responsive `viewBox`, and
 * deterministic cleanup under React Strict Mode.
 */
export function SVGExhibitionScene({
  autoPlay = false,
  startCompleted = false,
  timeScale = 1,
  onStageChange,
  onComplete,
  onControllerReady,
  className,
}: SVGExhibitionSceneProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const stageCbRef = useRef(onStageChange);
  const completeCbRef = useRef(onComplete);
  const readyCbRef = useRef(onControllerReady);

  useLayoutEffect(() => {
    stageCbRef.current = onStageChange;
    completeCbRef.current = onComplete;
    readyCbRef.current = onControllerReady;
  });

  useLayoutEffect(() => {
    const svgRoot = svgRef.current;
    if (!svgRoot) return;

    const controller = createSvgEntranceTimeline(svgRoot, {
      onStageChange: (stage) => stageCbRef.current?.(stage),
      onComplete: () => completeCbRef.current?.(),
    });

    readyCbRef.current?.(controller);

    if (startCompleted) {
      controller.completeImmediately();
    } else if (autoPlay) {
      controller.play(timeScale);
    }

    return () => {
      readyCbRef.current?.(null);
      controller.destroy();
    };
  }, [autoPlay, startCompleted, timeScale]);

  const { width, height } = SVG_SCENE_CONFIG.viewBox;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      role="presentation"
      data-entrance-mode="SVG"
      className={cn('block w-full h-full select-none pointer-events-none', className)}
      style={{ backgroundColor: SVG_SCENE_CONFIG.palette.bg }}
    >
      <SVGExhibitionLayers />
    </svg>
  );
}
