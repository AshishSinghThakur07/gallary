import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createLightingActivationTimeline,
  type LightingActivationController,
} from '../../animation/lightingActivationTimeline';
import {
  LIGHTING_CONFIG,
  LIGHTING_QUALITY_DETAILS,
} from '../../config/lightingConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import { BOOTH_CONFIGS } from '../../config/sceneConfig';
import { STALL_CONFIG } from '../../config/stallConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { PLATFORM_ATTACHMENTS } from '../../utils/platformGeometry';

export interface LightingHandoffHandle {
  play: (timeScale?: number) => void;
  pause: () => void;
  reset: () => void;
  seek: (normalizedProgress: number) => void;
  completeImmediately: () => void;
  cancel: () => void;
}

export interface ExhibitionLightingProps {
  tier: RenderingQualityTier;
  autoPlay?: boolean;
  timeScale?: number;
  /** Start immediately at final activated architectural lighting. */
  startCompleted?: boolean;
  onComplete?: () => void;
  onControllerReady?: (handle: LightingHandoffHandle) => void;
}

/**
 * AN-09 Cinematic Architectural Lighting Rig & Controlled Booth Illumination.
 * Replaces static FoundationLighting cleanly inside `LightingGroup` with zero
 * bloom, minimal light count, and quality-profile shadow scaling.
 */
export function ExhibitionLighting({
  tier,
  autoPlay = false,
  timeScale = 1,
  startCompleted = false,
  onComplete,
  onControllerReady,
}: ExhibitionLightingProps) {
  const { invalidate, get } = useThree();
  const detail = LIGHTING_QUALITY_DETAILS[tier];

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const aisleRef = useRef<THREE.PointLight>(null);
  const gatewayRef = useRef<THREE.PointLight>(null);

  const stripMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.secondaryIllumination,
        roughness: 0.3,
        metalness: 0.05,
        emissive: ENTRANCE_COLOR_TOKENS.activeIllumination,
        emissiveIntensity: 0,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      stripMaterial.dispose();
    };
  }, [stripMaterial]);

  // Apply refined exposure without overriding unrelated color management
  useEffect(() => {
    get().gl.toneMappingExposure = LIGHTING_CONFIG.toneMappingExposure;
  }, [get]);

  const controllerRef = useRef<LightingActivationController | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onControllerReadyRef = useRef(onControllerReady);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onControllerReadyRef.current = onControllerReady;
  });

  useEffect(() => {
    const controller = createLightingActivationTimeline(
      {
        ambientLight: ambientRef.current,
        hemisphereLight: hemiRef.current,
        keyLight: keyRef.current,
        rimLight: rimRef.current,
        aisleLight: aisleRef.current,
        gatewayLight: gatewayRef.current,
        stripMaterial,
        invalidate,
      },
      {
        onComplete: () => onCompleteRef.current?.(),
      },
    );
    controllerRef.current = controller;

    onControllerReadyRef.current?.({
      play: (scale = timeScale) => controller.play(scale),
      pause: () => controller.pause(),
      reset: () => controller.reset(),
      seek: (p) => controller.seek(p),
      completeImmediately: () => controller.completeImmediately(),
      cancel: () => controller.cancel(),
    });

    if (startCompleted) {
      controller.completeImmediately();
    } else if (autoPlay) {
      controller.play(timeScale);
    }

    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [tier, autoPlay, timeScale, startCompleted, stripMaterial, invalidate]);

  const { ambient, hemisphere, keyLight, rimLight, aisleWarmLight, gatewayAccentLight } =
    LIGHTING_CONFIG;

  return (
    <group name="LightingGroup">
      <ambientLight
        ref={ambientRef}
        color={ambient.color}
        intensity={startCompleted ? ambient.finalIntensity : ambient.constructionIntensity}
      />

      <hemisphereLight
        ref={hemiRef}
        args={[
          hemisphere.skyColor,
          hemisphere.groundColor,
          startCompleted ? hemisphere.finalIntensity : hemisphere.constructionIntensity,
        ]}
      />

      <directionalLight
        ref={keyRef}
        color={keyLight.color}
        intensity={startCompleted ? keyLight.finalIntensity : keyLight.constructionIntensity}
        position={keyLight.position}
        castShadow={detail.castKeyShadows}
        shadow-mapSize={[detail.shadowMapSize, detail.shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-keyLight.shadowBounds}
        shadow-camera-right={keyLight.shadowBounds}
        shadow-camera-top={keyLight.shadowBounds}
        shadow-camera-bottom={-keyLight.shadowBounds}
        shadow-bias={keyLight.shadowBias}
        shadow-normalBias={keyLight.shadowNormalBias}
      />

      <directionalLight
        ref={rimRef}
        color={rimLight.color}
        intensity={startCompleted ? rimLight.finalIntensity : rimLight.constructionIntensity}
        position={rimLight.position}
      />

      {detail.enableAisleLight && (
        <pointLight
          ref={aisleRef}
          color={aisleWarmLight.color}
          intensity={startCompleted ? aisleWarmLight.finalIntensity : aisleWarmLight.constructionIntensity}
          distance={aisleWarmLight.distance}
          decay={aisleWarmLight.decay}
          position={aisleWarmLight.position}
        />
      )}

      {detail.enableGatewayLight && (
        <pointLight
          ref={gatewayRef}
          color={gatewayAccentLight.color}
          intensity={startCompleted ? gatewayAccentLight.finalIntensity : gatewayAccentLight.constructionIntensity}
          distance={gatewayAccentLight.distance}
          decay={gatewayAccentLight.decay}
          position={gatewayAccentLight.position}
        />
      )}

      {/* Restrained thin overhead booth emissive strips (zero extra point lights!) */}
      {detail.enableBoothStrips &&
        BOOTH_CONFIGS.filter((b) => b.row === 'rear').map((booth) => {
          const att = PLATFORM_ATTACHMENTS.booths[booth.id];
          const height = STALL_CONFIG.heightByRow[booth.row];
          return (
            <mesh
              key={`strip-${booth.id}`}
              name={`BoothLightStrip-${booth.code}`}
              position={[att.origin[0], att.floorY + height - 0.1, att.origin[2] - 0.65]}
              material={stripMaterial}
            >
              <boxGeometry args={[booth.footprint[0] * 0.56, 0.02, 0.04]} />
            </mesh>
          );
        })}
    </group>
  );
}
