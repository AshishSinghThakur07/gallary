import { useMemo } from 'react';
import { resolveAdaptiveDpr } from '../config/responsiveConfig';
import type {
  DeviceCapabilityResult,
  EntranceFallbackReason,
  RenderingQualityTier,
} from '../types/entrance.types';
import { fitOrthographicCameraToBounds, type CameraFitResult } from '../utils/cameraFit';
import { getExhibitionBounds, type ExhibitionBoundsSet } from '../utils/sceneBounds';
import { useDeviceCapability } from './useDeviceCapability';
import {
  useViewportDimensions,
  type ViewportDimensionsSnapshot,
} from './useViewportDimensions';

export interface FallbackDecision {
  readonly shouldUseFallback: boolean;
  readonly fallbackTier: Extract<RenderingQualityTier, 'SVG' | 'STATIC'> | null;
  readonly reason: EntranceFallbackReason;
}

/**
 * Explicit AN-15 SVG / static fallback contract derived from device capability.
 * Allows hosts to mount a lightweight fallback without initializing WebGL.
 */
export function getFallbackDecision(
  capability: DeviceCapabilityResult,
  userSimplified = false,
): FallbackDecision {
  if (capability.reducedMotion) {
    return {
      shouldUseFallback: true,
      fallbackTier: 'STATIC',
      reason: 'reduced-motion',
    };
  }
  if (userSimplified) {
    return {
      shouldUseFallback: true,
      fallbackTier: 'SVG',
      reason: 'low-capability-device',
    };
  }
  if (!capability.webglSupported) {
    return {
      shouldUseFallback: true,
      fallbackTier: 'SVG',
      reason: 'webgl-unavailable',
    };
  }
  return {
    shouldUseFallback: false,
    fallbackTier: null,
    reason: 'none',
  };
}

export interface ResponsiveSceneSnapshot {
  readonly viewport: ViewportDimensionsSnapshot;
  readonly cameraFit: CameraFitResult;
  readonly bounds: ExhibitionBoundsSet;
  readonly capability: DeviceCapabilityResult;
  readonly adaptiveDpr: number;
  readonly fallback: FallbackDecision;
}

/**
 * Unified responsive composition hook providing single-source viewport metrics,
 * precomputed exhibition bounds, camera fit parameters, clamped DPR, and the
 * AN-15 fallback contract without creating duplicate resize listeners.
 */
export function useResponsiveScene(options: {
  readonly tierOverride?: RenderingQualityTier;
  readonly viewportOverride?: { readonly width: number; readonly height: number } | null;
  readonly userSimplified?: boolean;
} = {}): ResponsiveSceneSnapshot {
  const viewport = useViewportDimensions(options.viewportOverride);
  const capability = useDeviceCapability();
  const activeTier = options.tierOverride ?? capability.tier;

  return useMemo(() => {
    const bounds = getExhibitionBounds();
    const cameraFit = fitOrthographicCameraToBounds(viewport.width, viewport.height);
    const adaptiveDpr = resolveAdaptiveDpr(activeTier, viewport.devicePixelRatio);
    const fallback = getFallbackDecision(capability, options.userSimplified);

    return {
      viewport,
      cameraFit,
      bounds,
      capability,
      adaptiveDpr,
      fallback,
    };
  }, [viewport, capability, activeTier, options.userSimplified]);
}
