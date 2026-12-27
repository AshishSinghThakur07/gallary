import gsap from 'gsap';
import type * as THREE from 'three';
import { EXHIBIT_CONFIG } from '../config/exhibitConfig';

export interface ExhibitAnimationRefs {
  readonly baseGroup: THREE.Group | null;
  readonly primaryGroup: THREE.Group | null;
  readonly secondaryGroup?: THREE.Group | null;
  readonly indicatorGroup?: THREE.Group | null;
  /** Optional specialized motion handles. */
  readonly turbineRotor?: THREE.Group | null;
  readonly solarWingLeft?: THREE.Group | null;
  readonly solarWingRight?: THREE.Group | null;
  readonly computeBlades?: readonly (THREE.Group | null)[];
}

export interface ExhibitAssemblyTargets {
  readonly exhibits: readonly ExhibitAnimationRefs[];
  readonly allowSecondaryMotion: boolean;
  readonly invalidate?: () => void;
}

export interface ExhibitAssemblyController {
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
  destroy: () => void;
}

/**
 * Composable GSAP timeline driving all 6 procedural scientific exhibits
 * (local 0.00–0.70s / global 1.80–2.50s) with distinct physical behaviors:
 * turbine blade spin settle, satellite wing unfolding, compute blade slide-in,
 * vertical mechanical stacking, and restrained indicator illumination.
 */
export function createExhibitAssemblyTimeline(
  targets: ExhibitAssemblyTargets,
  options: { onComplete?: () => void } = {},
): ExhibitAssemblyController {
  const { windows } = EXHIBIT_CONFIG;
  const notify = () => targets.invalidate?.();

  const applyInitial = () => {
    targets.exhibits.forEach((ex) => {
      if (ex.baseGroup) {
        ex.baseGroup.position.y = 0.14;
        ex.baseGroup.visible = false;
      }
      if (ex.primaryGroup) {
        ex.primaryGroup.position.y = 0.22;
        ex.primaryGroup.visible = false;
      }
      if (ex.secondaryGroup) {
        ex.secondaryGroup.position.y = 0.16;
        ex.secondaryGroup.visible = false;
      }
      if (ex.indicatorGroup) {
        ex.indicatorGroup.scale.setScalar(0.001);
        ex.indicatorGroup.visible = false;
      }
      if (ex.turbineRotor) {
        ex.turbineRotor.rotation.z = 0;
      }
      if (ex.solarWingLeft) {
        ex.solarWingLeft.rotation.y = Math.PI * 0.44;
      }
      if (ex.solarWingRight) {
        ex.solarWingRight.rotation.y = -Math.PI * 0.44;
      }
      if (ex.computeBlades) {
        ex.computeBlades.forEach((blade) => {
          if (blade) blade.position.z = 0.18;
        });
      }
    });
    notify();
  };

  const applyFinal = () => {
    targets.exhibits.forEach((ex) => {
      if (ex.baseGroup) {
        ex.baseGroup.position.y = 0;
        ex.baseGroup.visible = true;
      }
      if (ex.primaryGroup) {
        ex.primaryGroup.position.y = 0;
        ex.primaryGroup.visible = true;
      }
      if (ex.secondaryGroup) {
        ex.secondaryGroup.position.y = 0;
        ex.secondaryGroup.visible = true;
      }
      if (ex.indicatorGroup) {
        ex.indicatorGroup.scale.setScalar(1);
        ex.indicatorGroup.visible = true;
      }
      if (ex.turbineRotor) {
        ex.turbineRotor.rotation.z = targets.allowSecondaryMotion ? Math.PI * 0.68 : 0;
      }
      if (ex.solarWingLeft) {
        ex.solarWingLeft.rotation.y = 0;
      }
      if (ex.solarWingRight) {
        ex.solarWingRight.rotation.y = 0;
      }
      if (ex.computeBlades) {
        ex.computeBlades.forEach((blade) => {
          if (blade) blade.position.z = 0;
        });
      }
    });
    notify();
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: notify,
    onComplete: () => {
      applyFinal();
      options.onComplete?.();
    },
  });

  targets.exhibits.forEach((ex, idx) => {
    // 1. Primary exhibit base drops cleanly onto pedestal
    if (ex.baseGroup) {
      const start = windows.bases.start + idx * windows.bases.stagger;
      tl.set(ex.baseGroup, { visible: true }, start).to(
        ex.baseGroup.position,
        { y: 0, duration: windows.bases.duration, ease: 'power2.out' },
        start,
      );
    }

    // 2. Main mechanical/architectural body seats
    if (ex.primaryGroup) {
      const start = windows.primary.start + idx * windows.primary.stagger;
      tl.set(ex.primaryGroup, { visible: true }, start).to(
        ex.primaryGroup.position,
        { y: 0, duration: windows.primary.duration, ease: 'power3.out' },
        start,
      );
    }

    // 3. Specialized unfolding / slide-in / rotation
    const deployStart = windows.deploy.start + idx * windows.deploy.stagger;
    if (ex.solarWingLeft) {
      tl.to(
        ex.solarWingLeft.rotation,
        { y: 0, duration: windows.deploy.duration, ease: 'power3.out' },
        deployStart,
      );
    }
    if (ex.solarWingRight) {
      tl.to(
        ex.solarWingRight.rotation,
        { y: 0, duration: windows.deploy.duration, ease: 'power3.out' },
        deployStart,
      );
    }
    if (ex.computeBlades) {
      ex.computeBlades.forEach((blade, bIdx) => {
        if (!blade) return;
        tl.to(
          blade.position,
          { z: 0, duration: 0.2, ease: 'power2.out' },
          deployStart + bIdx * 0.04,
        );
      });
    }
    if (ex.turbineRotor && targets.allowSecondaryMotion) {
      tl.to(
        ex.turbineRotor.rotation,
        { z: Math.PI * 0.68, duration: 0.36, ease: 'power2.out' },
        windows.secondary.start,
      );
    }

    // 4. Secondary structures settle
    if (ex.secondaryGroup) {
      tl.set(ex.secondaryGroup, { visible: true }, windows.secondary.start).to(
        ex.secondaryGroup.position,
        { y: 0, duration: windows.secondary.duration, ease: 'power3.out' },
        windows.secondary.start,
      );
    }

    // 5. Restrained status indicators activate cleanly (no flashing loop)
    if (ex.indicatorGroup) {
      tl.set(ex.indicatorGroup, { visible: true }, windows.indicators.start + idx * 0.015).to(
        ex.indicatorGroup.scale,
        { x: 1, y: 1, z: 1, duration: 0.16, ease: 'power2.out' },
        windows.indicators.start + idx * 0.015,
      );
    }
  });

  applyInitial();

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      applyInitial();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    reset: () => {
      tl.pause(0);
      applyInitial();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
      notify();
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      applyFinal();
    },
    cancel: () => tl.pause(),
    destroy: () => {
      tl.kill();
    },
  };
}
