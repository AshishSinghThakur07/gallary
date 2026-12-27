import { useEffect } from 'react';
import { SITE_BRAND } from '@/config/navigation';
import { ENTRANCE_COLOR_TOKENS } from '../config/materialTokens';
import { SVG_SCENE_CONFIG } from './config/svgSceneConfig';
import { isoBoxFaces } from './utils/isometricProjection';
import { cn } from '@/lib/cn';

export interface StaticEntranceProps {
  /** Optional minimal architectural silhouette above/below the wordmark. */
  showSilhouette?: boolean;
  /** Fires immediately when static fallback is ready for dismissal/handover. */
  onReady?: () => void;
  className?: string;
}

/**
 * Minimal zero-animation static fallback for reduced-motion or severely
 * constrained devices. Zero WebGL, zero Three.js, zero continuous animation.
 * Never traps users or blocks immediate dismissal.
 */
export function StaticEntrance({
  showSilhouette = true,
  onReady,
  className,
}: StaticEntranceProps) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const plinth = isoBoxFaces(0, 0, 0, 12.6, 0.7, 8.8);
  const rearA = isoBoxFaces(-3.6, 0.7, -2.4, 2.4, 1.8, 1.6);
  const rearB = isoBoxFaces(0, 0.7, -2.4, 2.6, 2.0, 1.6);
  const rearC = isoBoxFaces(3.6, 0.7, -2.4, 2.4, 1.8, 1.6);

  return (
    <div
      aria-hidden="true"
      role="presentation"
      data-entrance-mode="STATIC"
      className={cn(
        'pointer-events-none select-none w-full h-full flex flex-col items-center justify-center gap-6 px-6 text-center',
        className,
      )}
      style={{ backgroundColor: ENTRANCE_COLOR_TOKENS.sceneBackground }}
    >
      <div className="flex flex-col items-center gap-2.5">
        <span
          className="font-display font-bold uppercase tracking-[-0.03em] leading-[1.02] text-[clamp(1.35rem,3.6vw,3rem)]"
          style={{ color: ENTRANCE_COLOR_TOKENS.brandingPrimary }}
        >
          {SITE_BRAND.fullName}
        </span>
        <span
          className="block h-[2px] w-16"
          style={{ backgroundColor: ENTRANCE_COLOR_TOKENS.brandingAccent }}
        />
      </div>

      {showSilhouette && (
        <svg
          viewBox="0 0 960 620"
          className="w-full max-w-[460px] h-auto opacity-85"
          aria-hidden="true"
        >
          <polygon points={plinth.top} fill={SVG_SCENE_CONFIG.palette.deckTop} />
          <polygon points={plinth.left} fill={SVG_SCENE_CONFIG.palette.deckLeft} />
          <polygon points={plinth.right} fill={SVG_SCENE_CONFIG.palette.deckRight} />
          {[rearA, rearB, rearC].map((b, idx) => (
            <g key={idx}>
              <polygon points={b.top} fill={SVG_SCENE_CONFIG.palette.boothWallFront} />
              <polygon points={b.left} fill={SVG_SCENE_CONFIG.palette.boothWallLeft} />
              <polygon points={b.right} fill={SVG_SCENE_CONFIG.palette.boothWallRight} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
