import gsap from 'gsap';
import type * as THREE from 'three';
import { LIGHTING_CONFIG } from '../config/lightingConfig';

export interface LightingActivationTargets {
  readonly ambientLight?: THREE.AmbientLight | null;
  readonly hemisphereLight?: THREE.HemisphereLight | null;
  readonly keyLight?: THREE.DirectionalLight | null;
  readonly rimLight?: THREE.DirectionalLight | null;
  readonly aisleLight?: THREE.PointLight | null;
  readonly gatewayLight?: THREE.PointLight | null;
  readonly stripMaterial?: THREE.MeshStandardMaterial | null;
  readonly invalidate?: () => void;
}

export interface LightingActivationController {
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
 * Composable GSAP lighting activation timeline (0.00–0.50s local / 2.50–3.00s global).
 * Smoothly transitions from quiet construction illumination to the final
 * architectural showcase presentation without harsh flashes or bloom.
 */
export function createLightingActivationTimeline(
  targets: LightingActivationTargets,
  options: { onComplete?: () => void } = {},
): LightingActivationController {
  const { windows } = LIGHTING_CONFIG;
  const notify = () => targets.invalidate?.();

  const state: {
    ambient: number;
    hemi: number;
    key: number;
    rim: number;
    aisle: number;
    gateway: number;
    stripEmissive: number;
  } = {
    ambient: LIGHTING_CONFIG.ambient.constructionIntensity,
    hemi: LIGHTING_CONFIG.hemisphere.constructionIntensity,
    key: LIGHTING_CONFIG.keyLight.constructionIntensity,
    rim: LIGHTING_CONFIG.rimLight.constructionIntensity,
    aisle: LIGHTING_CONFIG.aisleWarmLight.constructionIntensity,
    gateway: LIGHTING_CONFIG.gatewayAccentLight.constructionIntensity,
    stripEmissive: 0.0,
  };

  const applyAll = () => {
    if (targets.ambientLight) targets.ambientLight.intensity = state.ambient;
    if (targets.hemisphereLight) targets.hemisphereLight.intensity = state.hemi;
    if (targets.keyLight) targets.keyLight.intensity = state.key;
    if (targets.rimLight) targets.rimLight.intensity = state.rim;
    if (targets.aisleLight) targets.aisleLight.intensity = state.aisle;
    if (targets.gatewayLight) targets.gatewayLight.intensity = state.gateway;
    if (targets.stripMaterial) targets.stripMaterial.emissiveIntensity = state.stripEmissive;
    notify();
  };

  const resetValues = () => {
    state.ambient = LIGHTING_CONFIG.ambient.constructionIntensity;
    state.hemi = LIGHTING_CONFIG.hemisphere.constructionIntensity;
    state.key = LIGHTING_CONFIG.keyLight.constructionIntensity;
    state.rim = LIGHTING_CONFIG.rimLight.constructionIntensity;
    state.aisle = LIGHTING_CONFIG.aisleWarmLight.constructionIntensity;
    state.gateway = LIGHTING_CONFIG.gatewayAccentLight.constructionIntensity;
    state.stripEmissive = 0.0;
    applyAll();
  };

  const finalValues = () => {
    state.ambient = LIGHTING_CONFIG.ambient.finalIntensity;
    state.hemi = LIGHTING_CONFIG.hemisphere.finalIntensity;
    state.key = LIGHTING_CONFIG.keyLight.finalIntensity;
    state.rim = LIGHTING_CONFIG.rimLight.finalIntensity;
    state.aisle = LIGHTING_CONFIG.aisleWarmLight.finalIntensity;
    state.gateway = LIGHTING_CONFIG.gatewayAccentLight.finalIntensity;
    state.stripEmissive = 0.65;
    applyAll();
  };

  const tl = gsap.timeline({
    paused: true,
    onUpdate: applyAll,
    onComplete: () => {
      finalValues();
      options.onComplete?.();
    },
  });

  // 1. Primary architectural rig settles into final balance (0.00–0.16s)
  tl.to(
    state,
    {
      ambient: LIGHTING_CONFIG.ambient.finalIntensity,
      hemi: LIGHTING_CONFIG.hemisphere.finalIntensity,
      key: LIGHTING_CONFIG.keyLight.finalIntensity,
      rim: LIGHTING_CONFIG.rimLight.finalIntensity,
      duration: windows.primaryRig.duration,
      ease: 'sine.inOut',
    },
    windows.primaryRig.start,
  );

  // 2. Subtle warm central aisle bounce (0.06–0.26s)
  tl.to(
    state,
    {
      aisle: LIGHTING_CONFIG.aisleWarmLight.finalIntensity,
      duration: windows.aisleBounce.duration,
      ease: 'power2.out',
    },
    windows.aisleBounce.start,
  );

  // 3. Thin booth overhead emissive strips (0.14–0.36s)
  tl.to(
    state,
    {
      stripEmissive: 0.65,
      duration: windows.emissiveStrips.duration,
      ease: 'power2.out',
    },
    windows.emissiveStrips.start,
  );

  // 4. Entrance gateway Signature Orange accent illumination (0.30–0.50s)
  tl.to(
    state,
    {
      gateway: LIGHTING_CONFIG.gatewayAccentLight.finalIntensity,
      duration: windows.gateway.duration,
      ease: 'power2.out',
    },
    windows.gateway.start,
  );

  resetValues();

  return {
    timeline: tl,
    play: (timeScale = 1) => {
      resetValues();
      tl.timeScale(timeScale);
      tl.play(0);
    },
    pause: () => tl.pause(),
    reset: () => {
      tl.pause(0);
      resetValues();
    },
    seek: (normalizedProgress: number) => {
      const clamped = Math.max(0, Math.min(1, normalizedProgress));
      tl.pause();
      tl.progress(clamped);
      applyAll();
    },
    completeImmediately: () => {
      tl.pause();
      tl.progress(1);
      finalValues();
    },
    cancel: () => tl.pause(),
    destroy: () => {
      tl.kill();
    },
  };
}
