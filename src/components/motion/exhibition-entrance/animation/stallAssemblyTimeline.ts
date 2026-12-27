import gsap from 'gsap';
import type * as THREE from 'three';
import { STALL_CONFIG } from '../config/stallConfig';

export interface BoothAssemblyRefs {
  readonly pillarsGroup: THREE.Group | null;
  readonly wallsGroup: THREE.Group | null;
  readonly frameGroup: THREE.Group | null;
  readonly canopyGroup: THREE.Group | null;
  readonly furnitureGroup: THREE.Group | null;
  readonly accentsGroup: THREE.Group | null;
}

export interface StallAssemblyTargets {
  /** Ordered spatially (rear row A–C first, front row D–F next). */
  readonly booths: readonly BoothAssemblyRefs[];
  readonly gatewayGroup?: THREE.Group | null;
  readonly gatewayBeamGroup?: THREE.Group | null;
  readonly gatewayAccentGroup?: THREE.Group | null;
  readonly invalidate?: () => void;
}

export interface StallAssemblyController {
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
 * Composable GSAP timeline driving the 0.80s stall assembly (global 1.00–1.80s).
 * Respects structural construction order:
 *   Pillars (grounded base) -> Walls -> Overhead Frames -> Canopies ->
 *   Counters & Pedestals -> Entrance Gateway -> Signature Orange Accents.
 */
export function createStallAssemblyTimeline(
  targets: StallAssemblyTargets,
  options: { onComplete?: () => void } = {},
): StallAssemblyController {
  const { windows, offsets } = STALL_CONFIG;
  const notify = () => targets.invalidate?.();

  const applyInitial = () => {
    targets.booths.forEach((b) => {
      if (b.pillarsGroup) {
        b.pillarsGroup.scale.y = 0.001;
        b.pillarsGroup.visible = false;
      }
      if (b.wallsGroup) {
        b.wallsGroup.position.y = offsets.wallSlideY;
        b.wallsGroup.scale.y = 0.01;
        b.wallsGroup.visible = false;
      }
      if (b.frameGroup) {
        b.frameGroup.position.y = offsets.frameDropY;
        b.frameGroup.visible = false;
      }
      if (b.canopyGroup) {
        b.canopyGroup.position.y = offsets.canopyDropY;
        b.canopyGroup.visible = false;
      }
      if (b.furnitureGroup) {
        b.furnitureGroup.position.y = offsets.furnitureDropY;
        b.furnitureGroup.visible = false;
      }
      if (b.accentsGroup) {
        b.accentsGroup.scale.x = 0.001;
        b.accentsGroup.visible = false;
      }
    });

    if (targets.gatewayGroup) {
      targets.gatewayGroup.scale.y = 0.001;
      targets.gatewayGroup.visible = false;
    }
    if (targets.gatewayBeamGroup) {
      targets.gatewayBeamGroup.position.y = offsets.gatewayDropY;
      targets.gatewayBeamGroup.visible = false;
    }
    if (targets.gatewayAccentGroup) {
      targets.gatewayAccentGroup.scale.x = 0.001;
      targets.gatewayAccentGroup.visible = false;
    }

    notify();
  };

  const applyFinal = () => {
    targets.booths.forEach((b) => {
      if (b.pillarsGroup) {
        b.pillarsGroup.scale.y = 1;
        b.pillarsGroup.visible = true;
      }
      if (b.wallsGroup) {
        b.wallsGroup.position.y = 0;
        b.wallsGroup.scale.y = 1;
        b.wallsGroup.visible = true;
      }
      if (b.frameGroup) {
        b.frameGroup.position.y = 0;
        b.frameGroup.visible = true;
      }
      if (b.canopyGroup) {
        b.canopyGroup.position.y = 0;
        b.canopyGroup.visible = true;
      }
      if (b.furnitureGroup) {
        b.furnitureGroup.position.y = 0;
        b.furnitureGroup.visible = true;
      }
      if (b.accentsGroup) {
        b.accentsGroup.scale.x = 1;
        b.accentsGroup.visible = true;
      }
    });

    if (targets.gatewayGroup) {
      targets.gatewayGroup.scale.y = 1;
      targets.gatewayGroup.visible = true;
    }
    if (targets.gatewayBeamGroup) {
      targets.gatewayBeamGroup.position.y = 0;
      targets.gatewayBeamGroup.visible = true;
    }
    if (targets.gatewayAccentGroup) {
      targets.gatewayAccentGroup.scale.x = 1;
      targets.gatewayAccentGroup.visible = true;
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

  targets.booths.forEach((b, idx) => {
    // 1. Structural pillars rise cleanly from grounded pad base
    if (b.pillarsGroup) {
      const start = windows.pillars.start + idx * windows.pillars.stagger;
      tl.set(b.pillarsGroup, { visible: true }, start).to(
        b.pillarsGroup.scale,
        { y: 1, duration: windows.pillars.duration, ease: 'power2.out' },
        start,
      );
    }

    // 2. Partition walls rise/settle between pillars
    if (b.wallsGroup) {
      const start = windows.walls.start + idx * windows.walls.stagger;
      tl.set(b.wallsGroup, { visible: true }, start)
        .to(
          b.wallsGroup.position,
          { y: 0, duration: windows.walls.duration, ease: 'power3.out' },
          start,
        )
        .to(
          b.wallsGroup.scale,
          { y: 1, duration: windows.walls.duration * 0.85, ease: 'power3.out' },
          start,
        );
    }

    // 3. Overhead frames descend cleanly onto established pillars
    if (b.frameGroup) {
      const start = windows.frames.start + idx * windows.frames.stagger;
      tl.set(b.frameGroup, { visible: true }, start).to(
        b.frameGroup.position,
        { y: 0, duration: windows.frames.duration, ease: 'power2.inOut' },
        start,
      );
    }

    // 4. Open-frame partial canopies settle
    if (b.canopyGroup) {
      const start = windows.canopies.start + idx * windows.canopies.stagger;
      tl.set(b.canopyGroup, { visible: true }, start).to(
        b.canopyGroup.position,
        { y: 0, duration: windows.canopies.duration, ease: 'power3.out' },
        start,
      );
    }

    // 5. Counters & exhibit pedestals drop gently onto booth pad
    if (b.furnitureGroup) {
      const start = windows.furniture.start + idx * windows.furniture.stagger;
      tl.set(b.furnitureGroup, { visible: true }, start).to(
        b.furnitureGroup.position,
        { y: 0, duration: windows.furniture.duration, ease: 'power3.out' },
        start,
      );
    }

    // 6. Signature Orange / Red architectural accents extend cleanly
    if (b.accentsGroup) {
      const start = windows.accents.start + idx * 0.012;
      tl.set(b.accentsGroup, { visible: true }, start).to(
        b.accentsGroup.scale,
        { x: 1, duration: windows.accents.duration, ease: 'sine.inOut' },
        start,
      );
    }
  });

  // 7. Entrance gateway columns + beam + restrained orange accent bar
  if (targets.gatewayGroup) {
    tl.set(targets.gatewayGroup, { visible: true }, windows.gateway.start).to(
      targets.gatewayGroup.scale,
      { y: 1, duration: 0.2, ease: 'power2.out' },
      windows.gateway.start,
    );
  }
  if (targets.gatewayBeamGroup) {
    tl.set(targets.gatewayBeamGroup, { visible: true }, windows.gateway.start + 0.1).to(
      targets.gatewayBeamGroup.position,
      { y: 0, duration: 0.17, ease: 'power2.inOut' },
      windows.gateway.start + 0.1,
    );
  }
  if (targets.gatewayAccentGroup) {
    tl.set(targets.gatewayAccentGroup, { visible: true }, windows.accents.start + 0.04).to(
      targets.gatewayAccentGroup.scale,
      { x: 1, duration: 0.14, ease: 'sine.inOut' },
      windows.accents.start + 0.04,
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
