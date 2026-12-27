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

function probeWebGL(): 0 | 1 | 2 {
  if (typeof document === 'undefined') return 0;
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2', {
      failIfMajorPerformanceCaveat: false,
      powerPreference: 'default',
    });
    if (gl2) {
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
      return 2;
    }
    const gl1 =
      canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
    if (gl1) {
      (gl1 as WebGLRenderingContext)
        .getExtension('WEBGL_lose_context')
        ?.loseContext();
      return 1;
    }
    return 0;
  } catch {
    return 0;
  }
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

  const webglVersion = probeWebGL();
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
    webglVersion === 1 ||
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
