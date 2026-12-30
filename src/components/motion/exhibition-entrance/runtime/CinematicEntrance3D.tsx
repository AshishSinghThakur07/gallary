import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { MasterEntranceController } from '../animation/masterEntranceTimeline';
import { ENTRANCE_CONFIG } from '../config/entranceConfig';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import { useEntranceSlot } from '../controller/entranceSlotContext';
import { ExhibitionCanvas } from '../ExhibitionCanvas';
import { EntranceTransition } from '../transition/EntranceTransition';
import type { BrandingExitRefs } from '../types/transition.types';
import {
  EntranceBranding,
  type BrandingHandoffHandle,
} from '../ui/EntranceBranding';

/**
 * Default-exported lazy runtime adapter uniting the full AN-03 → AN-14 3D scene
 * with AN-12 Branding, AN-13 Sliding Gateway Transition, and AN-16/17 Lifecycle
 * Slot API. Loaded strictly via `React.lazy()` ONLY when eligibility passes.
 */
export default function CinematicEntrance3D() {
  const slot = useEntranceSlot();
  const [canvasConcealed, setCanvasConcealed] = useState(false);
  const [brandingSlot, setBrandingSlot] = useState<gsap.core.Timeline | null>(null);
  const [brandingRefs, setBrandingRefs] = useState<BrandingExitRefs | null>(null);
  const [transitionSlot, setTransitionSlot] = useState<gsap.core.Timeline | null>(null);

  const slotRef = useRef(slot);
  const generationRef = useRef(slot?.generation ?? 0);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressRafRef = useRef<number | null>(null);

  useEffect(() => {
    slotRef.current = slot;
  });

  useEffect(() => {
    return () => {
      if (progressRafRef.current !== null) {
        window.cancelAnimationFrame(progressRafRef.current);
      }
    };
  }, []);

  const qualityProfile =
    slot?.activeMode === 'OPTIMIZED_3D'
      ? ENTRANCE_CONFIG.qualityProfiles.BALANCED
      : ENTRANCE_CONFIG.qualityProfiles.HIGH;

  const isMasterReadyToBuild = Boolean(brandingSlot && transitionSlot);

  const handleCanvasReady = useCallback(() => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.markReady();
  }, []);

  const handleCanvasFailure = useCallback(() => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.reportFailure();
  }, []);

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

  const handleMasterReady = useCallback((controller: MasterEntranceController) => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.markPlaying();
    controller.play(1.25);

    // Zero-React-rerender playback progress bar synced directly to master timeline
    const tick = () => {
      if (!api.isGenerationCurrent(generationRef.current)) return;
      const progress = controller.getProgress();
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (progress < 1) {
        progressRafRef.current = window.requestAnimationFrame(tick);
      } else {
        progressRafRef.current = null;
      }
    };
    if (progressRafRef.current !== null) {
      window.cancelAnimationFrame(progressRafRef.current);
    }
    progressRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  const handleStageChange = useCallback((stage: string) => {
    if (stage === 'TRANSITION') {
      slotRef.current?.markTransitioning();
    }
  }, []);

  const handleMasterComplete = useCallback(() => {
    const api = slotRef.current;
    if (!api || !api.isGenerationCurrent(generationRef.current)) return;
    api.complete();
  }, []);

  const handleTransitionReady = useCallback(
    (handle: { timeline: gsap.core.Timeline } | null) => {
      setTransitionSlot(handle?.timeline ?? null);
    },
    [],
  );

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Hide (do NOT unmount yet!) when doors seal at 9.66s so the parent
          MasterEntranceTimeline continues driving the 9.66–10.00s door opening.
          EntranceController unmounts the entire 3D runtime cleanly at 10.00s. */}
      <div
        className={cn(
          'absolute inset-0',
          canvasConcealed && 'invisible opacity-0 pointer-events-none',
        )}
        style={{ zIndex: TRANSITION_CONFIG.layers.canvas }}
      >
        <ExhibitionCanvas
          profile={qualityProfile}
          experienceMode="cinematic10s"
          cameraPresetId="establishing"
          frameloop="always"
          showBoundaries={false}
          showValidationObjects={false}
          showBlueprint={false}
          showPlatform
          platformStartCompleted
          showStalls
          stallsStartCompleted
          showExhibits
          exhibitsStartCompleted
          showRobotics
          useCinematicLighting
          lightingStartCompleted
          useCinematicCamera
          brandingSlot={brandingSlot}
          transitionSlot={transitionSlot}
          enableMasterTimeline={isMasterReadyToBuild}
          onReady={handleCanvasReady}
          onFailure={handleCanvasFailure}
          onMasterStageChange={handleStageChange}
          onMasterComplete={handleMasterComplete}
          onMasterControllerReady={handleMasterReady}
        />
      </div>

      <div
        className={cn(
          'absolute inset-0 pointer-events-none',
          canvasConcealed && 'opacity-0',
        )}
        style={{ zIndex: TRANSITION_CONFIG.layers.branding }}
      >
        <EntranceBranding showTagline onControllerReady={handleBrandingReady} />
      </div>

      {/* Thin real cinematic playback progress line (fades smoothly before doors part) */}
      <div
        aria-hidden="true"
        className={cn(
          'fixed inset-x-0 bottom-0 h-[2px] bg-ivory/10 pointer-events-none transition-opacity duration-200',
          canvasConcealed && 'opacity-0',
        )}
        style={{ zIndex: TRANSITION_CONFIG.layers.controls }}
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-orange will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Mount EntranceTransition once brandingRefs are available so the timeline
          is constructed once and MasterEntranceTimeline never starts a stale copy. */}
      {brandingRefs && (
        <EntranceTransition
          brandingRefs={brandingRefs}
          onCanvasConcealedChange={setCanvasConcealed}
          onControllerReady={handleTransitionReady}
        />
      )}
    </div>
  );
}
