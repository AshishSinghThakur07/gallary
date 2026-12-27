import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import {
  createCanvasTexture,
  drawGateFasciaPlate,
  drawGateRearFace,
  drawGateWordmarkColor,
  drawGateWordmarkShadow,
  drawPillarPlate,
} from './signageCanvas';

export interface ExhibitionGateSignProps {
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
}

/**
 * Physical Main Entrance Gate for the interactive seven-stall exhibition hall.
 * Matches the refined V3 preloader's exact `RRGI EXHIBITION 2026` typography,
 * institutional mark from `public/favicon.svg`, beveled anodized framing,
 * mirror-safe rear signage, and vertical pillar plates (`RRGI` / `2026`).
 */
export function ExhibitionGateSign({ profile, materials }: ExhibitionGateSignProps) {
  const { entranceGate } = EXHIBITION_SCENE_CONFIG;
  const { spanWidth, columnWidth, columnDepth, clearanceHeight, fasciaHeight, fasciaDepth } =
    entranceGate;
  const totalWidth = spanWidth + columnWidth * 2;
  const colX = spanWidth / 2 + columnWidth / 2;
  const fasciaY = clearanceHeight + fasciaHeight / 2;
  const frontZ = fasciaDepth / 2 + 0.002;
  const rearZ = -fasciaDepth / 2 - 0.002;

  const textures = useMemo(() => {
    const aniso = profile.anisotropy;
    return {
      base: createCanvasTexture(2048, 256, drawGateFasciaPlate, aniso),
      color: createCanvasTexture(2560, 320, drawGateWordmarkColor, aniso),
      shadow: createCanvasTexture(2048, 256, drawGateWordmarkShadow, Math.min(8, aniso)),
      rear: createCanvasTexture(1536, 192, drawGateRearFace, Math.min(8, aniso)),
      leftPillar: createCanvasTexture(
        160,
        1024,
        (ctx, w, h) => drawPillarPlate(ctx, w, h, 'RRGI', false),
        aniso,
      ),
      rightPillar: createCanvasTexture(
        160,
        1024,
        (ctx, w, h) => drawPillarPlate(ctx, w, h, '2026', true),
        aniso,
      ),
    };
  }, [profile.anisotropy]);

  const bezelGeo = useMemo(
    () =>
      profile.useBevels
        ? new RoundedBoxGeometry(
            totalWidth + 0.08,
            fasciaHeight + 0.06,
            fasciaDepth - 0.02,
            2,
            0.016,
          )
        : null,
    [profile.useBevels, totalWidth, fasciaHeight, fasciaDepth],
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      bezelGeo?.dispose();
    };
  }, [bezelGeo]);

  return (
    <group
      name="InteractiveMainEntranceGate"
      position={[
        entranceGate.position[0],
        entranceGate.position[1],
        entranceGate.position[2],
      ]}
    >
      {/* Left and Right Navy Entrance Pillars */}
      {(['left', 'right'] as const).map((side) => {
        const x = side === 'left' ? -colX : colX;
        const plateTex = side === 'left' ? textures.leftPillar : textures.rightPillar;
        return (
          <group key={side} position={[x, 0, 0]}>
            <mesh
              position={[0, clearanceHeight / 2, 0]}
              material={materials.navyFrame}
              castShadow={profile.enableShadows}
              receiveShadow
            >
              <boxGeometry args={[columnWidth, clearanceHeight, columnDepth]} />
            </mesh>
            {/* Base anchor shoe */}
            <mesh
              position={[0, 0.03, 0]}
              material={materials.charcoal}
              receiveShadow
            >
              <boxGeometry args={[columnWidth + 0.08, 0.06, columnDepth + 0.08]} />
            </mesh>
            {/* Vertical pillar graphic plate */}
            <mesh position={[0, clearanceHeight * 0.56, columnDepth / 2 + 0.008]}>
              <planeGeometry args={[0.145, 0.94]} />
              <meshStandardMaterial
                map={plateTex}
                roughness={0.6}
                metalness={0.08}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
          </group>
        );
      })}

      {/* Overhead Gate Fascia Header */}
      <group position={[0, fasciaY, 0]}>
        {bezelGeo ? (
          <mesh
            geometry={bezelGeo}
            material={materials.navyFrame}
            castShadow={profile.enableShadows}
            receiveShadow
          />
        ) : (
          <mesh material={materials.navyFrame}>
            <boxGeometry args={[totalWidth + 0.06, fasciaHeight + 0.05, fasciaDepth - 0.02]} />
          </mesh>
        )}

        {/* Matte ivory fascia slab */}
        <mesh
          material={materials.ivoryPanel}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[totalWidth, fasciaHeight, fasciaDepth]} />
        </mesh>

        {/* Printed fascia base plate with official emblem */}
        <mesh position={[0, 0, frontZ]}>
          <planeGeometry args={[totalWidth - 0.02, fasciaHeight - 0.02]} />
          <meshStandardMaterial
            map={textures.base}
            roughness={0.76}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Contact shadow beneath lettering */}
        <mesh position={[0.004, -0.006, frontZ + 0.003]}>
          <planeGeometry args={[totalWidth - 0.02, fasciaHeight - 0.02]} />
          <meshBasicMaterial
            map={textures.shadow}
            transparent
            opacity={0.32}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Anti-aliased crisp front wordmark */}
        <mesh position={[0, 0, frontZ + 0.009]}>
          <planeGeometry args={[totalWidth - 0.02, fasciaHeight - 0.02]} />
          <meshStandardMaterial
            map={textures.color}
            transparent
            depthWrite={false}
            roughness={0.44}
            metalness={0.12}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>

        {/* Mirror-safe rear fascia face for interior viewing */}
        <mesh position={[0, 0, rearZ]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[totalWidth - 0.02, fasciaHeight - 0.02]} />
          <meshStandardMaterial
            map={textures.rear}
            roughness={0.72}
            metalness={0.06}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Brushed aluminum weather cap */}
        {profile.tier === 'HIGH' && (
          <mesh
            position={[0, fasciaHeight / 2 + 0.032, 0]}
            material={materials.brushedAluminium}
          >
            <boxGeometry args={[totalWidth + 0.1, 0.02, fasciaDepth + 0.02]} />
          </mesh>
        )}

        {/* Signature orange lower reveal trim */}
        <mesh position={[0, -fasciaHeight / 2 - 0.018, 0]}>
          <boxGeometry args={[spanWidth * 0.42, 0.022, fasciaDepth * 0.35]} />
          <meshStandardMaterial
            color={EXHIBITION_PALETTE.signatureOrange}
            roughness={0.38}
            metalness={0.12}
          />
        </mesh>
      </group>
    </group>
  );
}
