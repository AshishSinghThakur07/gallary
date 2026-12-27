import gsap from 'gsap';
import * as THREE from 'three';
import { PLATFORM_CONFIG } from '../config/platformConfig';

export interface PlatformTimelineTargets {
  readonly foundationGroup?: THREE.Group | null;
  readonly deckGroup?: THREE.Group | null;
  readonly floorPanelGroups: readonly THREE.Group[];
  readonly walkwayGroup?: THREE.Group | null;
  readonly boothPadGroups: readonly THREE.Group[];
  readonly thresholdGroup?: THREE.Group | null;
  readonly edgeDetailsGroup?: THREE.Group | null;
  /** Optional invalidator for demand-driven R3F Canvas. */
  readonly invalidate?: () => void;
}

export interface PlatformAnimationController {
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
 * Composable GSAP timeline orchestrating the 0.50s exploded-view architectural
 * platform assembly (global entrance window 0.50–1.00s).
 *
 * Uses precision vertical placement and restrained horizontal slide — no zero-scale
 * box pops and no elastic bounce — keeping zero React rerenders per frame.
 */
export function createPlatformTimeline(
  targets: PlatformTimelineTargets,
  options: { onComplete?: () => void } = {},
): PlatformAnimationController {
  const { windows, offsets } = PLATFORM_CONFIG;
  const notify = () => targets.invalidate?.();

  const applyInitial = () => {
    if (targets.foundationGroup) {
      targets.foundationGroup.position.y = offsets.foundationStartY;
      targets.foundationGroup.visible = false;
    }
    if (targets.deckGroup) {
      targets.deckGroup.position.y = offsets.deckLiftY;
      targets.deckGroup.visible = false;
    }
    targets.floorPanelGroups.forEach((g) => {
      g.position.y = offsets.floorPanelLiftY;
      g.visible = false;
    });
    if (targets.walkwayGroup) {
      targets.walkwayGroup.position.y = offsets.floorPanelLiftY * 0.6;
      targets.walkwayGroup.visible = false;
    }
    targets.boothPadGroups.forEach((g) => {
      g.position.y = offsets.boothPadLiftY;
      g.visible = false;
    });
    if (targets.thresholdGroup) {
      targets.thresholdGroup.position.z = offsets.thresholdSlideZ;
      targets.thresholdGroup.visible = false;
    }
    if (targets.edgeDetailsGroup) {
      targets.edgeDetailsGroup.scale.x = offsets.inlayScaleStart;
      targets.edgeDetailsGroup.visible = false;
    }
    notify();
  };

  const applyFinal = () => {
    if (targets.foundationGroup) {
      targets.foundationGroup.position.y = 0;
      targets.foundationGroup.visible = true;
    }
    if (targets.deckGroup) {
      targets.deckGroup.position.y = 0;
      targets.deckGroup.visible = true;
    }
    targets.floorPanelGroups.forEach((g) => {
      g.position.y = 0;
      g.visible = true;
    });
    if (targets.walkwayGroup) {
      targets.walkwayGroup.position.y = 0;
      targets.walkwayGroup.visible = true;
    }
    targets.boothPadGroups.forEach((g) => {
      g.position.y = 0;
      g.visible = true;
    });
    if (targets.thresholdGroup) {
      targets.thresholdGroup.position.z = 0;
      targets.thresholdGroup.visible = true;
    }
    if (targets.edgeDetailsGroup) {
      targets.edgeDetailsGroup.scale.x = 1;
      targets.edgeDetailsGroup.visible = true;
    }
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

  // 1. Structural foundation rises cleanly into final position (0.00 -> 0.18s)
  if (targets.foundationGroup) {
    tl.set(targets.foundationGroup, { visible: true }, windows.foundation.start).to(
      targets.foundationGroup.position,
      {
        y: 0,
        duration: windows.foundation.duration,
        ease: 'power2.out',
      },
      windows.foundation.start,
    );
  }

  // 2. Architectural deck settles onto the foundation (0.08 -> 0.28s)
  if (targets.deckGroup) {
    tl.set(targets.deckGroup, { visible: true }, windows.deck.start).to(
      targets.deckGroup.position,
      {
        y: 0,
        duration: windows.deck.duration,
        ease: 'power3.out',
      },
      windows.deck.start,
    );
  }

  // 3. Modular finished flooring panels settle with slight architectural stagger (0.16 -> 0.40s)
  targets.floorPanelGroups.forEach((panel, idx) => {
    const start = windows.floor.start + idx * windows.floor.stagger;
    tl.set(panel, { visible: true }, start).to(
      panel.position,
      {
        y: 0,
        duration: Math.max(0.1, windows.floor.duration - idx * 0.015),
        ease: 'power2.inOut',
      },
      start,
    );
  });

  // Central walkway aligns smoothly alongside flooring panels
  if (targets.walkwayGroup) {
    tl.set(targets.walkwayGroup, { visible: true }, windows.floor.start + 0.04).to(
      targets.walkwayGroup.position,
      {
        y: 0,
        duration: 0.18,
        ease: 'power3.out',
      },
      windows.floor.start + 0.04,
    );
  }

  // 4. Booth foundation pads A–F engage (0.25 -> 0.43s)
  targets.boothPadGroups.forEach((pad, idx) => {
    const start = windows.booths.start + idx * windows.booths.stagger;
    tl.set(pad, { visible: true }, start).to(
      pad.position,
      {
        y: 0,
        duration: Math.max(0.08, windows.booths.duration - idx * 0.01),
        ease: 'power3.out',
      },
      start,
    );
  });

  // 5. Entrance threshold slides precisely into contact with the platform (0.30 -> 0.46s)
  if (targets.thresholdGroup) {
    tl.set(targets.thresholdGroup, { visible: true }, windows.threshold.start).to(
      targets.thresholdGroup.position,
      {
        z: 0,
        duration: windows.threshold.duration,
        ease: 'power3.out',
      },
      windows.threshold.start,
    );
  }

  // 6. Signature Orange edge inlays extend symmetrically (0.38 -> 0.50s)
  if (targets.edgeDetailsGroup) {
    tl.set(targets.edgeDetailsGroup, { visible: true }, windows.details.start).to(
      targets.edgeDetailsGroup.scale,
      {
        x: 1,
        duration: windows.details.duration,
        ease: 'sine.inOut',
      },
      windows.details.start,
    );
  }

  applyInitial();

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      applyInitial();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => {
      tl.pause();
    },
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
    cancel: () => {
      tl.pause();
    },
    destroy: () => {
      tl.kill();
    },
  };
}
