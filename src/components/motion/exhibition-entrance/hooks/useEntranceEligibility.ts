import { useMemo } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  ENTRANCE_POLICY,
  type EntranceSessionRecord,
} from '../config/entrancePolicy';
import {
  selectEntranceRenderer,
  type RendererSelectionResult,
} from '../controller/entranceStateMachine';
import type { EntranceRendererMode } from '../fallback/config/svgSceneConfig';
import { readEntranceSession } from '../utils/sessionStorageUtils';
import { useDeviceCapability } from './useDeviceCapability';

export interface EntranceEligibilityResult {
  readonly routeEligible: boolean;
  readonly sessionRecord: EntranceSessionRecord | null;
  readonly hasSessionMarker: boolean;
  readonly reducedMotion: boolean;
  readonly webglSupported: boolean;
  readonly selection: RendererSelectionResult;
}

export function isRouteEligibleForEntrance(pathname: string): boolean {
  const normalized = pathname === '' ? '/' : pathname.split('?')[0].split('#')[0];
  return (ENTRANCE_POLICY.eligibleRoutes as readonly string[]).includes(normalized);
}

/**
 * Evaluates entrance eligibility & progressive-enhancement renderer mode
 * strictly BEFORE loading any Three.js or SVG bundles.
 */
export function useEntranceEligibility(options: {
  readonly pathname: string;
  readonly ignoreSession?: boolean;
  readonly forceMode?: EntranceRendererMode | null;
}): EntranceEligibilityResult {
  const reducedMotion = useReducedMotion();
  const capability = useDeviceCapability();
  const { pathname, ignoreSession = false, forceMode = null } = options;

  return useMemo(() => {
    const routeEligible = isRouteEligibleForEntrance(pathname);
    const sessionRecord = ignoreSession ? null : readEntranceSession();
    const hasSessionMarker = Boolean(sessionRecord);

    const selection = selectEntranceRenderer({
      routeEligible,
      hasSessionMarker,
      reducedMotion,
      // Mobile visitors get the short vector assembly. Keep 3D on capable desktops.
      webglSupported: capability.webglVersion === 2,
      qualityTier: capability.isTouchViewport ? 'LOW' : capability.tier,
      forceMode,
    });

    return {
      routeEligible,
      sessionRecord,
      hasSessionMarker,
      reducedMotion,
      webglSupported: capability.webglSupported,
      selection,
    };
  }, [pathname, ignoreSession, forceMode, reducedMotion, capability]);
}
