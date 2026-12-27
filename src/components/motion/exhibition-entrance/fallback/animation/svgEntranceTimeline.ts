import gsap from 'gsap';
import {
  SVG_SCENE_CONFIG,
  type SvgEntranceStage,
} from '../config/svgSceneConfig';

export interface SVGEntranceController {
  readonly timeline: gsap.core.Timeline;
  play: (timeScale?: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
  destroy: () => void;
}

export interface SVGEntranceTimelineOptions {
  readonly onStageChange?: (stage: SvgEntranceStage) => void;
  readonly onComplete?: () => void;
}

/**
 * Lightweight, zero-Three.js GSAP timeline choreographing the complete
 * blueprint -> platform -> booths -> exhibits -> robotic pick-and-place ->
 * lighting -> framing reveal SVG sequence (~2.60s provisional target).
 * Queries `data-svg-*` elements once at initialization (never per frame).
 */
export function createSvgEntranceTimeline(
  svgRoot: SVGSVGElement,
  options: SVGEntranceTimelineOptions = {},
): SVGEntranceController {
  const { timing, easing } = SVG_SCENE_CONFIG;
  let lastStage: SvgEntranceStage = 'IDLE';

  const emitStage = (next: SvgEntranceStage) => {
    if (lastStage !== next) {
      lastStage = next;
      options.onStageChange?.(next);
    }
  };

  const q = <T extends Element>(selector: string) =>
    svgRoot.querySelector<T>(selector);

  const cameraGroup = q<SVGGElement>('[data-svg-camera-root]');
  const blueprintGroup = q<SVGGElement>('[data-svg-blueprint]');
  const bpPaths = Array.from(svgRoot.querySelectorAll<SVGPathElement>('[data-svg-bp-path]'));
  const drawingDot = q<SVGCircleElement>('[data-svg-draw-dot]');
  const plinthGroup = q<SVGGElement>('[data-svg-plinth]');
  const deckGroup = q<SVGGElement>('[data-svg-deck]');
  const walkwayGroup = q<SVGGElement>('[data-svg-walkway]');
  const gatewayGroup = q<SVGGElement>('[data-svg-gateway]');
  const pickupStation = q<SVGGElement>('[data-svg-pickup-station]');
  const lightingGroup = q<SVGGElement>('[data-svg-lighting]');
  const robotArmGroup = q<SVGGElement>('[data-svg-robot-arm]');
  const robotForearmGroup = q<SVGGElement>('[data-svg-robot-forearm]');
  const cpuEl = q<SVGGElement>('[data-svg-carried-cpu]');
  const boothEls = Array.from(svgRoot.querySelectorAll<SVGGElement>('[data-svg-booth]'));
  const exhibitEls = Array.from(svgRoot.querySelectorAll<SVGGElement>('[data-svg-exhibit]'));

  const pathLengths = bpPaths.map((p) => {
    try {
      return p.getTotalLength();
    } catch {
      return 480;
    }
  });

  const pickupX = Number(cpuEl?.dataset.pickupX ?? 0);
  const pickupY = Number(cpuEl?.dataset.pickupY ?? 0);
  const targetX = Number(cpuEl?.dataset.targetX ?? 0);
  const targetY = Number(cpuEl?.dataset.targetY ?? 0);

  const applyInitialState = () => {
    bpPaths.forEach((p, idx) => {
      const len = pathLengths[idx];
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, opacity: 0.9 });
    });
    if (blueprintGroup) gsap.set(blueprintGroup, { opacity: 1 });
    if (drawingDot) gsap.set(drawingDot, { opacity: 0 });
    if (plinthGroup) gsap.set(plinthGroup, { opacity: 0, y: 24 });
    if (deckGroup) gsap.set(deckGroup, { opacity: 0, y: 18 });
    if (walkwayGroup) gsap.set(walkwayGroup, { opacity: 0 });
    if (gatewayGroup) gsap.set(gatewayGroup, { opacity: 0, y: -20 });
    if (pickupStation) gsap.set(pickupStation, { opacity: 0, y: -10 });
    if (lightingGroup) gsap.set(lightingGroup, { opacity: 0 });
    if (boothEls.length > 0) gsap.set(boothEls, { opacity: 0, y: -18 });
    if (exhibitEls.length > 0) gsap.set(exhibitEls, { opacity: 0, y: -14 });
    if (robotArmGroup) {
      gsap.set(robotArmGroup, { rotation: -22, transformOrigin: '0px 0px' });
    }
    if (robotForearmGroup) {
      gsap.set(robotForearmGroup, { rotation: 36, transformOrigin: '0px 0px' });
    }
    if (cpuEl) {
      gsap.set(cpuEl, { x: pickupX, y: pickupY, opacity: 0 });
    }
    if (cameraGroup) {
      gsap.set(cameraGroup, {
        scale: 0.94,
        y: 12,
        transformOrigin: '480px 330px',
      });
    }
    emitStage('IDLE');
  };

  const applySettledState = () => {
    bpPaths.forEach((p) => gsap.set(p, { strokeDashoffset: 0 }));
    if (blueprintGroup) gsap.set(blueprintGroup, { opacity: 0.25 });
    if (drawingDot) gsap.set(drawingDot, { opacity: 0 });
    if (plinthGroup) gsap.set(plinthGroup, { opacity: 1, y: 0 });
    if (deckGroup) gsap.set(deckGroup, { opacity: 1, y: 0 });
    if (walkwayGroup) gsap.set(walkwayGroup, { opacity: 1 });
    if (gatewayGroup) gsap.set(gatewayGroup, { opacity: 1, y: 0 });
    if (pickupStation) gsap.set(pickupStation, { opacity: 1, y: 0 });
    if (lightingGroup) gsap.set(lightingGroup, { opacity: 1 });
    if (boothEls.length > 0) gsap.set(boothEls, { opacity: 1, y: 0 });
    if (exhibitEls.length > 0) gsap.set(exhibitEls, { opacity: 1, y: 0 });
    if (robotArmGroup) gsap.set(robotArmGroup, { rotation: -8 });
    if (robotForearmGroup) gsap.set(robotForearmGroup, { rotation: 24 });
    if (cpuEl) gsap.set(cpuEl, { x: targetX, y: targetY, opacity: 1 });
    if (cameraGroup) gsap.set(cameraGroup, { scale: 1.0, y: 20 });
    emitStage('COMPLETED');
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: () => {
      const t = tl.time();
      if (t <= 0.01) emitStage('IDLE');
      else if (t < timing.platform.start) emitStage('BLUEPRINT');
      else if (t < timing.stalls.start) emitStage('PLATFORM');
      else if (t < timing.exhibits.start) emitStage('STALLS');
      else if (t < timing.robotics.start) emitStage('EXHIBITS');
      else if (t < timing.lighting.start) emitStage('ROBOTICS');
      else if (t < timing.branding.start) emitStage('LIGHTING');
      else if (t < timing.transition.start) emitStage('BRANDING');
      else if (t < timing.totalDurationSec - 0.01) emitStage('TRANSITION');
      else emitStage('COMPLETED');
    },
    onComplete: () => {
      applySettledState();
      options.onComplete?.();
    },
  });

  applyInitialState();

  if (cameraGroup) {
    tl.fromTo(
      cameraGroup,
      { scale: 0.94, y: 12 },
      { scale: 1.0, y: 20, duration: timing.branding.start, ease: easing.camera, immediateRender: false },
      0,
    );
  }

  if (bpPaths.length > 0) {
    tl.fromTo(
      bpPaths,
      { strokeDashoffset: (i: number) => pathLengths[i] },
      {
        strokeDashoffset: 0,
        duration: timing.blueprint.duration,
        stagger: 0.025,
        ease: easing.blueprint,
        immediateRender: false,
      },
      timing.blueprint.start,
    );
  }
  if (drawingDot) {
    tl.fromTo(
      drawingDot,
      { opacity: 0 },
      { opacity: 1, duration: 0.06, immediateRender: false },
      timing.blueprint.start,
    ).to(
      drawingDot,
      { opacity: 0, duration: 0.08 },
      timing.blueprint.start + timing.blueprint.duration - 0.04,
    );
  }

  if (blueprintGroup) {
    tl.to(
      blueprintGroup,
      { opacity: 0.25, duration: 0.24, ease: 'power1.out' },
      timing.platform.start + 0.08,
    );
  }
  if (plinthGroup) {
    tl.fromTo(
      plinthGroup,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.22, ease: easing.platform, immediateRender: false },
      timing.platform.start,
    );
  }
  if (deckGroup) {
    tl.fromTo(
      deckGroup,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.22, ease: easing.platform, immediateRender: false },
      timing.platform.start + 0.08,
    );
  }
  if (walkwayGroup) {
    tl.fromTo(
      walkwayGroup,
      { opacity: 0 },
      { opacity: 1, duration: 0.16, ease: 'power1.out', immediateRender: false },
      timing.platform.start + 0.18,
    );
  }

  if (boothEls.length > 0) {
    tl.fromTo(
      boothEls,
      { opacity: 0, y: -18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.032,
        ease: easing.stalls,
        immediateRender: false,
      },
      timing.stalls.start,
    );
  }
  if (pickupStation) {
    tl.fromTo(
      pickupStation,
      { opacity: 0, y: -10 },
      { opacity: 1, y: 0, duration: 0.2, ease: easing.stalls, immediateRender: false },
      timing.stalls.start + 0.16,
    );
  }
  if (gatewayGroup) {
    tl.fromTo(
      gatewayGroup,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.32, ease: easing.stalls, immediateRender: false },
      timing.stalls.start + 0.18,
    );
  }

  if (exhibitEls.length > 0) {
    tl.fromTo(
      exhibitEls,
      { opacity: 0, y: -14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.32,
        stagger: 0.04,
        ease: easing.exhibits,
        immediateRender: false,
      },
      timing.exhibits.start,
    );
  }

  const rStart = timing.robotics.start;
  const rDur = timing.robotics.duration;
  if (cpuEl) {
    tl.fromTo(
      cpuEl,
      { opacity: 0, x: pickupX, y: pickupY },
      { opacity: 1, x: pickupX, y: pickupY, duration: rDur * 0.14, immediateRender: false },
      rStart,
    )
      .to(cpuEl, { y: pickupY - 26, duration: rDur * 0.22, ease: 'power2.out' }, rStart + rDur * 0.22)
      .to(cpuEl, { x: targetX, y: targetY - 22, duration: rDur * 0.34, ease: easing.robotics }, rStart + rDur * 0.44)
      .to(cpuEl, { x: targetX, y: targetY, duration: rDur * 0.18, ease: 'power2.in' }, rStart + rDur * 0.78);
  }
  if (robotArmGroup) {
    tl.to(robotArmGroup, { rotation: 22, duration: rDur * 0.24, ease: easing.robotics }, rStart)
      .to(robotArmGroup, { rotation: -46, duration: rDur * 0.44, ease: easing.robotics }, rStart + rDur * 0.28)
      .to(robotArmGroup, { rotation: -8, duration: rDur * 0.26, ease: easing.robotics }, rStart + rDur * 0.74);
  }
  if (robotForearmGroup) {
    tl.to(robotForearmGroup, { rotation: 48, duration: rDur * 0.24, ease: easing.robotics }, rStart)
      .to(robotForearmGroup, { rotation: -24, duration: rDur * 0.44, ease: easing.robotics }, rStart + rDur * 0.28)
      .to(robotForearmGroup, { rotation: 24, duration: rDur * 0.26, ease: easing.robotics }, rStart + rDur * 0.74);
  }

  if (lightingGroup) {
    tl.fromTo(
      lightingGroup,
      { opacity: 0 },
      { opacity: 1, duration: timing.lighting.duration, ease: easing.lighting, immediateRender: false },
      timing.lighting.start,
    );
  }

  tl.set({}, {}, timing.totalDurationSec);

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      applyInitialState();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    resume: () => tl.resume(),
    reset: () => {
      tl.pause(0);
      applyInitialState();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      applySettledState();
    },
    cancel: () => tl.pause(),
    destroy: () => {
      tl.kill();
    },
  };
}
