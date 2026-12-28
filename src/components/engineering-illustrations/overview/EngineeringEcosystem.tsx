import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { IllustrationQualityProfile } from '../config/qualityConfig';
import { StudioEnvironment } from '../shared/StudioEnvironment';
import type { IllustrationId } from '../types/illustration.types';
import {
  OVERVIEW_CYCLE_SEC,
  OVERVIEW_DISCIPLINE_MAP,
  OVERVIEW_PLATFORM,
} from './config/overviewLayout';
import { createOverviewMaterials } from './config/overviewMaterials';
import { OverviewCamera } from './OverviewCamera';
import { OverviewConnections } from './OverviewConnections';
import { OverviewLighting } from './OverviewLighting';
import { MiniBridge } from './models/MiniBridge';
import { MiniCommunicationTower } from './models/MiniCommunicationTower';
import { MiniDNA } from './models/MiniDNA';
import { MiniEngine } from './models/MiniEngine';
import { MiniProcessor } from './models/MiniProcessor';
import { MiniRobot } from './models/MiniRobot';
import { MiniWindTurbine } from './models/MiniWindTurbine';

export interface EngineeringEcosystemProps {
  profile: IllustrationQualityProfile;
  isPlaying: boolean;
  reducedMotion: boolean;
  hoveredDiscipline: IllustrationId | null;
  onHoverDiscipline: (id: IllustrationId | null) => void;
  onSelectDiscipline: (id: IllustrationId) => void;
  onReady: () => void;
}

/**
 * IA-14 Unified Engineering Ecosystem Scene.
 * One continuous 24.0s authoritative clock driving all seven lightweight
 * engineering models simultaneously inside one shared WebGL canvas.
 */
export function EngineeringEcosystem({
  profile,
  isPlaying,
  reducedMotion,
  hoveredDiscipline,
  onHoverDiscipline,
  onSelectDiscipline,
  onReady,
}: EngineeringEcosystemProps) {
  const materials = useMemo(() => createOverviewMaterials(), []);
  // Start on a balanced mid-motion pose when reduced-motion is preferred
  const timeRef = useRef(reducedMotion ? 3.2 : 0.0);
  const readyFiredRef = useRef(false);

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  useEffect(() => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady();
    }
  }, [onReady]);

  useEffect(() => {
    document.body.style.cursor = hoveredDiscipline ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredDiscipline]);

  useFrame((_, delta) => {
    if (!isPlaying) return;
    // Clamp delta to avoid large jumps after tab switch / sleep
    const dt = Math.min(0.05, Math.max(0, delta));
    timeRef.current = (timeRef.current + dt) % OVERVIEW_CYCLE_SEC;
  });

  const { width, depth } = OVERVIEW_PLATFORM;
  const shadowFloorY = -0.44;

  return (
    <group name="RRGIConnectedEcosystem">
      <StudioEnvironment profile={profile} floorY={shadowFloorY} />
      <OverviewLighting profile={profile} shadowFloorY={shadowFloorY} />
      <OverviewCamera reducedMotion={reducedMotion} tier={profile.tier} />

      {/* IA-15 Layered Floating Architectural Engineering Island (top strictly y = 0.000) */}
      <group name="EcosystemFloatingIsland">
        {/* Layer 1: Upper matte-graphite presentation surface */}
        <mesh
          position={[0, -0.04, 0]}
          material={materials.platformTop}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[width, 0.08, depth]} />
        </mesh>
        {/* Brushed-aluminum perimeter structural frame */}
        <mesh position={[0, -0.016, depth * 0.5 + 0.012]} material={materials.platformTrim}>
          <boxGeometry args={[width + 0.048, 0.032, 0.024]} />
        </mesh>
        <mesh position={[0, -0.016, -depth * 0.5 - 0.012]} material={materials.platformTrim}>
          <boxGeometry args={[width + 0.048, 0.032, 0.024]} />
        </mesh>
        <mesh position={[-width * 0.5 - 0.012, -0.016, 0]} material={materials.platformTrim}>
          <boxGeometry args={[0.024, 0.032, depth]} />
        </mesh>
        <mesh position={[width * 0.5 + 0.012, -0.016, 0]} material={materials.platformTrim}>
          <boxGeometry args={[0.024, 0.032, depth]} />
        </mesh>

        {/* Layer 2: Recessed intermediate technical copper/slate chassis */}
        <mesh
          position={[0, -0.115, 0]}
          material={materials.platformMid}
          castShadow={profile.enableShadows}
        >
          <boxGeometry args={[width - 0.18, 0.07, depth - 0.18]} />
        </mesh>
        {/* Subtle copper reveal edge running along intermediate chassis */}
        <mesh position={[0, -0.115, (depth - 0.18) * 0.5 + 0.008]} material={materials.copper}>
          <boxGeometry args={[width - 0.2, 0.014, 0.016]} />
        </mesh>
        <mesh position={[(width - 0.18) * 0.5 + 0.008, -0.115, 0]} material={materials.copper}>
          <boxGeometry args={[0.016, 0.014, depth - 0.2]} />
        </mesh>

        {/* Layer 3: Lower structural chassis hovering above shadow floor */}
        <mesh
          position={[0, -0.195, 0]}
          material={materials.platformSide}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[width + 0.04, 0.09, depth + 0.04]} />
        </mesh>

        {/* 4 corner machined mounting bolts */}
        {[
          [-width * 0.5 + 0.14, depth * 0.5 - 0.14],
          [width * 0.5 - 0.14, depth * 0.5 - 0.14],
          [-width * 0.5 + 0.14, -depth * 0.5 + 0.14],
          [width * 0.5 - 0.14, -depth * 0.5 + 0.14],
        ].map(([bx, bz], i) => (
          <mesh key={i} position={[bx, 0.005, bz]} material={materials.aluminum}>
            <cylinderGeometry args={[0.026, 0.032, 0.012, 8]} />
          </mesh>
        ))}

        {/* Restrained front-left institutional orange datum accent */}
        <mesh position={[-width * 0.5 + 0.54, 0.003, depth * 0.5 - 0.06]} material={materials.orangeAccent}>
          <boxGeometry args={[0.52, 0.006, 0.028]} />
        </mesh>
      </group>

      {/* Connected copper pathways linking all 6 outer disciplines into central CPU */}
      <OverviewConnections
        materials={materials}
        timeRef={timeRef}
        hoveredDiscipline={hoveredDiscipline}
      />

      {/* Seven lightweight simultaneously animated engineering modules */}
      <MiniProcessor
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['computing-ai'].anchorPos}
        hovered={hoveredDiscipline === 'computing-ai'}
        onHover={(h) => onHoverDiscipline(h ? 'computing-ai' : null)}
        onSelect={() => onSelectDiscipline('computing-ai')}
        enableShadows={profile.enableShadows}
      />

      <MiniRobot
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['robotics-mechatronics'].anchorPos}
        hovered={hoveredDiscipline === 'robotics-mechatronics'}
        onHover={(h) => onHoverDiscipline(h ? 'robotics-mechatronics' : null)}
        onSelect={() => onSelectDiscipline('robotics-mechatronics')}
        enableShadows={profile.enableShadows}
      />

      <MiniEngine
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['mechanical-engineering'].anchorPos}
        hovered={hoveredDiscipline === 'mechanical-engineering'}
        onHover={(h) => onHoverDiscipline(h ? 'mechanical-engineering' : null)}
        onSelect={() => onSelectDiscipline('mechanical-engineering')}
        enableShadows={profile.enableShadows}
      />

      <MiniCommunicationTower
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['electronics-communication'].anchorPos}
        hovered={hoveredDiscipline === 'electronics-communication'}
        onHover={(h) => onHoverDiscipline(h ? 'electronics-communication' : null)}
        onSelect={() => onSelectDiscipline('electronics-communication')}
        enableShadows={profile.enableShadows}
      />

      <MiniBridge
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['civil-engineering'].anchorPos}
        hovered={hoveredDiscipline === 'civil-engineering'}
        onHover={(h) => onHoverDiscipline(h ? 'civil-engineering' : null)}
        onSelect={() => onSelectDiscipline('civil-engineering')}
        enableShadows={profile.enableShadows}
      />

      <MiniDNA
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['biotechnology-healthcare'].anchorPos}
        hovered={hoveredDiscipline === 'biotechnology-healthcare'}
        onHover={(h) => onHoverDiscipline(h ? 'biotechnology-healthcare' : null)}
        onSelect={() => onSelectDiscipline('biotechnology-healthcare')}
        enableShadows={profile.enableShadows}
      />

      <MiniWindTurbine
        materials={materials}
        timeRef={timeRef}
        position={OVERVIEW_DISCIPLINE_MAP['energy-sustainability'].anchorPos}
        hovered={hoveredDiscipline === 'energy-sustainability'}
        onHover={(h) => onHoverDiscipline(h ? 'energy-sustainability' : null)}
        onSelect={() => onSelectDiscipline('energy-sustainability')}
        enableShadows={profile.enableShadows}
      />
    </group>
  );
}
