import gsap from 'gsap';
import * as THREE from 'three';
import { BLUEPRINT_CONFIG } from '../config/blueprintConfig';
import {
  applyDrawProgress,
  samplePolylineAtProgress,
  type SampledPolyline,
} from '../utils/blueprintGeometry';

export interface BlueprintTimelineTargets {
  readonly gridMajorMat?: THREE.LineBasicMaterial | null;
  readonly gridMinorMat?: THREE.LineBasicMaterial | null;
  readonly perimeterGeo?: THREE.BufferGeometry | null;
  readonly perimeterMat?: THREE.LineBasicMaterial | null;
  readonly perimeterPolyline?: SampledPolyline | null;
  readonly drawingHeadMesh?: THREE.Mesh | null;
  readonly drawingHeadMat?: THREE.MeshBasicMaterial | null;
  readonly boothOuterGeos: readonly THREE.BufferGeometry[];
  readonly boothInnerGeos: readonly THREE.BufferGeometry[];
  readonly boothMat?: THREE.LineBasicMaterial | null;
  readonly boothInnerMat?: THREE.LineBasicMaterial | null;
  readonly walkwayRailGeo?: THREE.BufferGeometry | null;
  readonly walkwayTickGeo?: THREE.BufferGeometry | null;
  readonly walkwayMat?: THREE.LineBasicMaterial | null;
  readonly markersMat?: THREE.LineBasicMaterial | null;
  /** Optional invalidator for demand-driven R3F Canvas. */
  readonly invalidate?: () => void;
}

export interface BlueprintAnimationController {
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
  /** Fade settled blueprint lines smoothly for AN-05 platform handoff. */
  fadeForPlatformHandoff: (durationSec?: number) => gsap.core.Tween | null;
  destroy: () => void;
}

/**
 * Builds a composable GSAP timeline driving the entire 0.00–0.50s Engineering
 * Blueprint stage using direct Three.js mutable refs (zero React frame rerenders).
 */
export function createBlueprintTimeline(
  targets: BlueprintTimelineTargets,
  options: { onComplete?: () => void } = {},
): BlueprintAnimationController {
  const { windows, opacity } = BLUEPRINT_CONFIG;
  const scratchPos = new THREE.Vector3();
  const notify = () => targets.invalidate?.();

  const state = {
    gridAlpha: 0,
    perimeterProgress: 0,
    perimeterAlpha: opacity.perimeterActive,
    boothProgress: targets.boothOuterGeos.map(() => 0),
    boothAlpha: opacity.boothActive,
    walkwayProgress: 0,
    walkwayAlpha: opacity.walkwayActive,
    markersAlpha: 0,
    headAlpha: 0,
  };

  const applyAll = () => {
    if (targets.gridMajorMat) {
      targets.gridMajorMat.opacity = state.gridAlpha * opacity.majorGrid;
    }
    if (targets.gridMinorMat) {
      targets.gridMinorMat.opacity = state.gridAlpha * opacity.minorGrid;
    }
    if (targets.perimeterGeo) {
      applyDrawProgress(targets.perimeterGeo, state.perimeterProgress);
    }
    if (targets.perimeterMat) {
      targets.perimeterMat.opacity = state.perimeterAlpha;
    }
    if (targets.drawingHeadMesh && targets.perimeterPolyline) {
      samplePolylineAtProgress(
        targets.perimeterPolyline,
        state.perimeterProgress,
        scratchPos,
      );
      targets.drawingHeadMesh.position.copy(scratchPos);
      targets.drawingHeadMesh.position.y +=
        BLUEPRINT_CONFIG.elevations.drawingHead - BLUEPRINT_CONFIG.elevations.perimeter;
      targets.drawingHeadMesh.visible = state.headAlpha > 0.02;
    }
    if (targets.drawingHeadMat) {
      targets.drawingHeadMat.opacity = state.headAlpha;
    }
    targets.boothOuterGeos.forEach((geo, idx) => {
      applyDrawProgress(geo, state.boothProgress[idx] ?? 0);
    });
    targets.boothInnerGeos.forEach((geo, idx) => {
      applyDrawProgress(geo, state.boothProgress[idx] ?? 0);
    });
    if (targets.boothMat) {
      targets.boothMat.opacity = state.boothAlpha;
    }
    if (targets.boothInnerMat) {
      targets.boothInnerMat.opacity = state.boothAlpha * 0.58;
    }
    if (targets.walkwayRailGeo) {
      applyDrawProgress(targets.walkwayRailGeo, state.walkwayProgress);
    }
    if (targets.walkwayTickGeo) {
      applyDrawProgress(targets.walkwayTickGeo, state.walkwayProgress);
    }
    if (targets.walkwayMat) {
      targets.walkwayMat.opacity = state.walkwayAlpha;
    }
    if (targets.markersMat) {
      targets.markersMat.opacity = state.markersAlpha;
    }
    notify();
  };

  const resetValues = () => {
    state.gridAlpha = 0;
    state.perimeterProgress = 0;
    state.perimeterAlpha = opacity.perimeterActive;
    state.boothProgress = targets.boothOuterGeos.map(() => 0);
    state.boothAlpha = opacity.boothActive;
    state.walkwayProgress = 0;
    state.walkwayAlpha = opacity.walkwayActive;
    state.markersAlpha = 0;
    state.headAlpha = 0;
    applyAll();
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: applyAll,
    onComplete: () => {
      applyAll();
      options.onComplete?.();
    },
  });

  // 1. Subtle drafting grid emergence (0.00 -> 0.08s)
  tl.to(
    state,
    {
      gridAlpha: 1,
      duration: windows.grid.duration,
      ease: 'sine.inOut',
    },
    windows.grid.start,
  );

  // 2. Exhibition perimeter drawing + Signature Orange plotter head (0.05 -> 0.24s)
  tl.to(
    state,
    {
      headAlpha: 1,
      duration: 0.03,
      ease: 'none',
    },
    windows.perimeter.start,
  )
    .to(
      state,
      {
        perimeterProgress: 1,
        duration: windows.perimeter.duration,
        ease: 'none',
      },
      windows.perimeter.start,
    )
    .to(
      state,
      {
        headAlpha: 0,
        duration: 0.04,
        ease: 'power2.out',
      },
      windows.perimeter.start + windows.perimeter.duration - 0.02,
    );

  // 3. Staggered booth footprint drawings (0.14 -> 0.38s)
  targets.boothOuterGeos.forEach((_, idx) => {
    const start = windows.booths.start + idx * windows.booths.stagger;
    tl.to(
      state.boothProgress,
      {
        [idx]: 1,
        duration: Math.max(0.08, windows.booths.duration - idx * 0.02),
        ease: 'power2.out',
      },
      start,
    );
  });

  // 4. Central walkway circulation formation (0.23 -> 0.40s)
  tl.to(
    state,
    {
      walkwayProgress: 1,
      duration: windows.walkway.duration,
      ease: 'power2.out',
    },
    windows.walkway.start,
  );

  // 5. Architectural corner & crosshair markers (0.30 -> 0.45s)
  tl.to(
    state,
    {
      markersAlpha: opacity.markersActive,
      duration: windows.markers.duration,
      ease: 'sine.inOut',
    },
    windows.markers.start,
  );

  // 6. Settle active lines into calm completed construction guides (0.42 -> 0.50s)
  tl.to(
    state,
    {
      perimeterAlpha: opacity.perimeterSettled,
      boothAlpha: opacity.boothSettled,
      walkwayAlpha: opacity.walkwaySettled,
      markersAlpha: opacity.markersSettled,
      duration: windows.settle.duration,
      ease: 'power2.out',
    },
    windows.settle.start,
  );

  // Start cleanly at progress 0
  let handoffTween: gsap.core.Tween | null = null;
  const stopHandoff = () => {
    handoffTween?.kill();
    handoffTween = null;
  };
  resetValues();

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      stopHandoff();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => {
      handoffTween?.pause();
      tl.pause();
    },
    reset: () => {
      stopHandoff();
      tl.pause(0);
      resetValues();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      stopHandoff();
      tl.pause();
      tl.progress(clamped);
      applyAll();
    },
    completeImmediately: () => {
      stopHandoff();
      tl.pause();
      tl.progress(1);
      state.headAlpha = 0;
      applyAll();
    },
    cancel: () => {
      stopHandoff();
      tl.pause();
    },
    fadeForPlatformHandoff: (durationSec = 0.35) => {
      stopHandoff();
      handoffTween = gsap.to(state, {
        gridAlpha: 0.45,
        perimeterAlpha: opacity.handoffFade,
        boothAlpha: opacity.handoffFade,
        walkwayAlpha: opacity.handoffFade,
        markersAlpha: opacity.handoffFade,
        duration: durationSec,
        ease: 'sine.inOut',
        onUpdate: applyAll,
        onComplete: () => {
          handoffTween = null;
        },
      });
      return handoffTween;
    },
    destroy: () => {
      stopHandoff();
      tl.kill();
    },
  };
}
