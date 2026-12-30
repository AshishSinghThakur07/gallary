import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CeremonialArchitecture } from './CeremonialArchitecture';
import { CeremonyAtmosphere } from './CeremonyAtmosphere';
import {
  CEREMONY_PALETTE,
  CEREMONY_TIMING,
  INTENSITY_PROFILES,
  periodicPhase,
  type CeremonyScreenPreset,
  type QualityPreset,
} from './ceremonyConfig';
import type { CeremonyTextureSet } from './ceremonyTextures';
import { HeroTrophyAndPedestal } from './HeroTrophyAndPedestal';
import { RoyalVelvetCurtains } from './RoyalVelvetCurtains';
import { SideAwardsCollection } from './SideAwardsCollection';

export interface CeremonySceneProps {
  textures: CeremonyTextureSet;
  preset: QualityPreset;
  screen: CeremonyScreenPreset;
  paused: boolean;
  cameraMotion: boolean;
  movingSpotlights: boolean;
  particlesEnabled: boolean;
  isOpeningMode: boolean;
  finaleActive: boolean;
  replayNonce: number;
  confettiTriggerNonce: number;
  spotlightTriggerNonce: number;
  onSequenceSubtitle?: (override: string | null) => void;
}

/**
 * Authoritative 60-second Ceremonial Stage Scene:
 *  - Single global clock driving every animation periodically (t ∈ [0,1))
 *  - Periodic frontal cinematic camera choreography (±3.5% dolly, subtle L/R parallax)
 *  - Optional Opening Ceremony 20s one-time curtain reveal -> ambient loop
 *  - Optional Closing Grand Finale 25s -> continuous THANK YOU ambient loop
 */
export function CeremonyScene({
  textures,
  preset,
  screen,
  paused,
  cameraMotion,
  movingSpotlights,
  particlesEnabled,
  isOpeningMode,
  finaleActive,
  replayNonce,
  confettiTriggerNonce,
  spotlightTriggerNonce,
  onSequenceSubtitle,
}: CeremonySceneProps) {
  const { camera } = useThree();
  const clockRef = useRef(0);
  const openingClockRef = useRef(0);
  const finaleClockRef = useRef(0);
  const lastReplayRef = useRef(replayNonce);
  const lastConfettiRef = useRef(confettiTriggerNonce);
  const lastSpotlightRef = useRef(spotlightTriggerNonce);
  const lastSubtitleOverrideRef = useRef<string | null>(null);

  const openAmountRef = useRef(isOpeningMode ? 0 : 1);
  const openingProgressRef = useRef(isOpeningMode ? 0.35 : 1);
  const finaleBoostRef = useRef(0);
  const confettiBurstRef = useRef(0);
  const trophyHighlightRef = useRef(0);

  const intensity = INTENSITY_PROFILES[screen.intensity];

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Handle external replay / trigger pulses safely inside frame loop
    if (replayNonce !== lastReplayRef.current) {
      lastReplayRef.current = replayNonce;
      clockRef.current = 0;
      openingClockRef.current = 0;
      finaleClockRef.current = 0;
    }
    if (confettiTriggerNonce !== lastConfettiRef.current) {
      lastConfettiRef.current = confettiTriggerNonce;
      confettiBurstRef.current = 1.0;
    }
    if (spotlightTriggerNonce !== lastSpotlightRef.current) {
      lastSpotlightRef.current = spotlightTriggerNonce;
      trophyHighlightRef.current = 1.0;
    }

    if (!paused) {
      clockRef.current += delta;
      if (isOpeningMode) openingClockRef.current += delta;
      if (finaleActive) finaleClockRef.current += delta;
    }

    // Opening Ceremony 20s one-time curtain & hall reveal -> seamless loop
    if (isOpeningMode) {
      const ot = openingClockRef.current;
      // 00–03s closed -> 03–07s smooth symmetrical parting with cubic ease
      if (ot < 3) {
        openAmountRef.current = 0;
      } else if (ot < 7) {
        const u = (ot - 3) / 4;
        openAmountRef.current = 1 - Math.pow(1 - u, 3);
      } else {
        openAmountRef.current = 1;
      }
      // Hall lighting ramps from 07–11s
      openingProgressRef.current = THREE.MathUtils.clamp((ot - 4.5) / 5.5, 0.35, 1);
      if (ot >= 18 && ot <= 20) confettiBurstRef.current = Math.max(confettiBurstRef.current, 0.65);
    } else {
      openAmountRef.current = 1;
      openingProgressRef.current = 1;
    }

    // Closing Ceremony optional 25s Grand Finale choreography
    if (finaleActive) {
      const ft = finaleClockRef.current;
      finaleBoostRef.current = ft < 15 ? THREE.MathUtils.clamp(ft / 6, 0, 1) : THREE.MathUtils.clamp(1 - (ft - 15) / 10, 0.15, 1);
      if (ft >= 10 && ft <= 15) {
        confettiBurstRef.current = Math.max(confettiBurstRef.current, 0.95);
      }
      let nextSub: string | null = null;
      if (ft >= 15 && ft < 20) nextSub = 'CELEBRATING INNOVATION & EXCELLENCE';
      else if (ft >= 20) nextSub = 'THANK YOU';
      if (nextSub !== lastSubtitleOverrideRef.current) {
        lastSubtitleOverrideRef.current = nextSub;
        onSequenceSubtitle?.(nextSub);
      }
    } else {
      finaleBoostRef.current = 0;
      if (lastSubtitleOverrideRef.current !== null) {
        lastSubtitleOverrideRef.current = null;
        onSequenceSubtitle?.(null);
      }
    }

    // Periodic Frontal Cinematic Camera Choreography (60s exact return!)
    const t = periodicPhase(clockRef.current, CEREMONY_TIMING.loopDurationSec);
    const amp = cameraMotion ? intensity.cameraAmp : 0;
    // 00-10 wide -> 10-20 dolly in -> 20-30 right -> 30-40 center -> 40-50 left -> 50-60 origin
    const dolly = (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) * 0.52 * amp + finaleBoostRef.current * 0.45 * amp;
    const swayX = Math.sin(t * Math.PI * 2) * 0.36 * amp;
    const swayY = Math.sin(t * Math.PI * 4) * 0.04 * amp;

    camera.position.set(swayX, 3.15 + swayY, 13.4 - dolly);
    camera.lookAt(swayX * 0.25, 2.7, -1.25);
  });

  return (
    <>
      <color attach="background" args={[CEREMONY_PALETTE.royalIvory]} />
      <fog attach="fog" args={[CEREMONY_PALETTE.royalIvory, 16, 36]} />

      <CeremonialArchitecture
        textures={textures}
        preset={preset}
        clockRef={clockRef}
        openingProgressRef={openingProgressRef}
        finaleBoostRef={finaleBoostRef}
      />

      <SideAwardsCollection
        textures={textures}
        preset={preset}
        clockRef={clockRef}
      />

      <HeroTrophyAndPedestal
        textures={textures}
        preset={preset}
        intensity={intensity}
        trophyVariant={screen.trophyVariant ?? 'gold'}
        showEngineeringSculpture={screen.showEngineeringSculpture}
        showLamp={screen.showLamp}
        clockRef={clockRef}
        trophyHighlightRef={trophyHighlightRef}
        finaleBoostRef={finaleBoostRef}
      />

      <CeremonyAtmosphere
        preset={preset}
        intensity={intensity}
        movingSpotlights={movingSpotlights}
        particlesEnabled={particlesEnabled}
        clockRef={clockRef}
        confettiBurstRef={confettiBurstRef}
        trophyHighlightRef={trophyHighlightRef}
        finaleBoostRef={finaleBoostRef}
      />

      <RoyalVelvetCurtains
        textures={textures}
        preset={preset}
        intensity={intensity}
        clockRef={clockRef}
        openAmountRef={openAmountRef}
      />
    </>
  );
}
