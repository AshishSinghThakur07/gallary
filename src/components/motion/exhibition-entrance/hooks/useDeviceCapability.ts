import { hasWebGLSupport } from '@/components/exhibition/interactive/config/exhibitionQualityConfig';
import { useMemo } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type {
  DeviceCapabilityResult,
  EntranceFallbackReason,
  RenderingQualityTier,
} from '../types/entrance.types';

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/**
 * Progressive-enhancement capability probe for selecting an exhibition rendering tier.
 * Avoids user-agent sniffing, hardware model names, and invasive fingerprinting.
 */
export function detectDeviceCapability(
  reducedMotion: boolean,
): DeviceCapabilityResult {
  if (reducedMotion) {
    return {
      tier: 'STATIC',
      webglSupported: false,
      webglVersion: 0,
      reducedMotion: true,
      hardwareConcurrency: null,
      deviceMemoryGb: null,
      isTouchViewport: false,
      fallbackReason: 'reduced-motion',
    };
  }

  const webglVersion = hasWebGLSupport() ? 2 : 0;
  const webglSupported = webglVersion > 0;
  const nav =
    typeof navigator !== 'undefined' ? (navigator as NavigatorWithMemory) : null;
  const hardwareConcurrency =
    nav && typeof nav.hardwareConcurrency === 'number'
      ? nav.hardwareConcurrency
      : null;
  const deviceMemoryGb =
    nav && typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
  const isTouchViewport =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches);

  let tier: RenderingQualityTier = 'HIGH';
  let fallbackReason: EntranceFallbackReason = 'none';

  if (!webglSupported) {
    tier = 'SVG';
    fallbackReason = 'webgl-unavailable';
  } else if (
    (hardwareConcurrency !== null && hardwareConcurrency <= 2) ||
    (deviceMemoryGb !== null && deviceMemoryGb <= 2)
  ) {
    tier = 'LOW';
    fallbackReason = 'low-capability-device';
  } else if (
    (hardwareConcurrency !== null && hardwareConcurrency <= 4) ||
    (deviceMemoryGb !== null && deviceMemoryGb <= 4) ||
    isTouchViewport
  ) {
    tier = 'BALANCED';
  }

  return {
    tier,
    webglSupported,
    webglVersion,
    reducedMotion: false,
    hardwareConcurrency,
    deviceMemoryGb,
    isTouchViewport,
    fallbackReason,
  };
}

export function useDeviceCapability(): DeviceCapabilityResult {
  const reducedMotion = useReducedMotion();
  return useMemo(() => detectDeviceCapability(reducedMotion), [reducedMotion]);
}
