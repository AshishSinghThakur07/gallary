import { useEffect, useMemo, useState } from 'react';
import {
  resolveViewportProfileId,
  type ViewportProfileId,
} from '../config/responsiveConfig';

export interface ViewportDimensionsSnapshot {
  readonly width: number;
  readonly height: number;
  readonly aspect: number;
  readonly orientation: 'portrait' | 'landscape';
  readonly profileId: ViewportProfileId;
  readonly isShortHeight: boolean;
  readonly isCompactViewport: boolean;
  readonly devicePixelRatio: number;
}

function readViewport(
  width: number,
  height: number,
): ViewportDimensionsSnapshot {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const aspect = safeW / safeH;
  const profileId = resolveViewportProfileId(safeW, safeH);
  const dpr =
    typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio)
      ? window.devicePixelRatio
      : 1;

  return {
    width: safeW,
    height: safeH,
    aspect: Number(aspect.toFixed(3)),
    orientation: safeW >= safeH ? 'landscape' : 'portrait',
    profileId,
    isShortHeight: safeH <= 780,
    isCompactViewport: safeW < 640 || profileId === 'mobile-portrait',
    devicePixelRatio: dpr,
  };
}

/**
 * Single centralized, rAF-throttled viewport & orientation listener.
 * Avoids duplicate global resize handlers across camera, branding, and mask.
 */
export function useViewportDimensions(
  override?: { readonly width: number; readonly height: number } | null,
): ViewportDimensionsSnapshot {
  const overrideW = override?.width;
  const overrideH = override?.height;

  const [liveSnapshot, setLiveSnapshot] = useState<ViewportDimensionsSnapshot>(() =>
    readViewport(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900,
    ),
  );

  useEffect(() => {
    if (overrideW && overrideH) return;
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setLiveSnapshot(readViewport(window.innerWidth, window.innerHeight));
      });
    };

    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', schedule, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
    };
  }, [overrideW, overrideH]);

  return useMemo(
    () =>
      overrideW && overrideH
        ? readViewport(overrideW, overrideH)
        : liveSnapshot,
    [overrideW, overrideH, liveSnapshot],
  );
}
