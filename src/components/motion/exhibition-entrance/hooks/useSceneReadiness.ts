import { useCallback, useEffect, useRef, useState } from 'react';
import type { EntranceFallbackReason } from '../types/entrance.types';

export interface SceneReadinessSnapshot {
  readonly rendererReady: boolean;
  readonly cameraReady: boolean;
  readonly sceneMounted: boolean;
  readonly firstFrameRendered: boolean;
  readonly contextLost: boolean;
  readonly isReady: boolean;
  readonly error: string | null;
  readonly fallbackReason: EntranceFallbackReason;
}

export interface SceneReadinessCallbacks {
  onReady?: () => void;
  onFailure?: (reason: EntranceFallbackReason, message: string) => void;
  onDispose?: () => void;
}

/**
 * Predictable, idempotent readiness contract for the foundational 3D scene.
 * Tracks renderer/camera/mount/first-frame milestones without inventing fake
 * loading percentages or trapping the host UI on WebGL failure.
 */
export function useSceneReadiness(callbacks: SceneReadinessCallbacks = {}) {
  const [snapshot, setSnapshot] = useState<SceneReadinessSnapshot>({
    rendererReady: false,
    cameraReady: false,
    sceneMounted: false,
    firstFrameRendered: false,
    contextLost: false,
    isReady: false,
    error: null,
    fallbackReason: 'none',
  });

  const readyFiredRef = useRef(false);
  const failureFiredRef = useRef(false);
  const callbacksRef = useRef(callbacks);

  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  const tryEmitReady = useCallback((next: SceneReadinessSnapshot) => {
    if (
      !readyFiredRef.current &&
      next.rendererReady &&
      next.cameraReady &&
      next.sceneMounted &&
      next.firstFrameRendered &&
      !next.contextLost &&
      !next.error
    ) {
      readyFiredRef.current = true;
      callbacksRef.current.onReady?.();
      return { ...next, isReady: true };
    }
    return next;
  }, []);

  const markRendererReady = useCallback(() => {
    setSnapshot((prev) => tryEmitReady({ ...prev, rendererReady: true }));
  }, [tryEmitReady]);

  const markCameraReady = useCallback(() => {
    setSnapshot((prev) => tryEmitReady({ ...prev, cameraReady: true }));
  }, [tryEmitReady]);

  const markSceneMounted = useCallback(() => {
    setSnapshot((prev) => tryEmitReady({ ...prev, sceneMounted: true }));
  }, [tryEmitReady]);

  const markFirstFrameRendered = useCallback(() => {
    setSnapshot((prev) => tryEmitReady({ ...prev, firstFrameRendered: true }));
  }, [tryEmitReady]);

  const markContextLost = useCallback(() => {
    setSnapshot((prev) => {
      if (!failureFiredRef.current) {
        failureFiredRef.current = true;
        callbacksRef.current.onFailure?.(
          'webgl-context-lost',
          'WebGL rendering context was lost.',
        );
      }
      return {
        ...prev,
        contextLost: true,
        isReady: false,
        error: 'WebGL rendering context was lost.',
        fallbackReason: 'webgl-context-lost',
      };
    });
  }, []);

  const markContextRestored = useCallback(() => {
    failureFiredRef.current = false;
    setSnapshot((prev) => ({
      ...prev,
      contextLost: false,
      error: null,
      fallbackReason: 'none',
    }));
  }, []);

  const markFailure = useCallback(
    (reason: EntranceFallbackReason, message: string) => {
      setSnapshot((prev) => {
        if (!failureFiredRef.current) {
          failureFiredRef.current = true;
          callbacksRef.current.onFailure?.(reason, message);
        }
        return {
          ...prev,
          isReady: false,
          error: message,
          fallbackReason: reason,
        };
      });
    },
    [],
  );

  const reset = useCallback(() => {
    readyFiredRef.current = false;
    failureFiredRef.current = false;
    setSnapshot({
      rendererReady: false,
      cameraReady: false,
      sceneMounted: false,
      firstFrameRendered: false,
      contextLost: false,
      isReady: false,
      error: null,
      fallbackReason: 'none',
    });
  }, []);

  useEffect(() => {
    return () => {
      callbacksRef.current.onDispose?.();
    };
  }, []);

  return {
    snapshot,
    markRendererReady,
    markCameraReady,
    markSceneMounted,
    markFirstFrameRendered,
    markContextLost,
    markContextRestored,
    markFailure,
    reset,
  };
}
