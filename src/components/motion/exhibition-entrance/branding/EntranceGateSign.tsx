import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { RenderingQualityTier } from '../types/entrance.types';
import { exhibitionBranding } from './ExhibitionBranding';
import { PhysicalSignageText } from './PhysicalSignageText';
import {
  acquireSignageTexture,
  drawGateFasciaBase,
  drawGateRearFace,
  drawGateWordmarkColor,
  drawGateWordmarkShadow,
  drawGateWordmarkSide,
  drawPillarVerticalPlate,
  releaseSignageTexture,
} from './signageTextures';

export interface EntranceGateSignProps {
  tier: RenderingQualityTier;
  /** Physical width spanning cleanly across the entrance portal columns. */
  width: number;
  /** Vertical center relative to the portal root (`ExhibitionEntranceGateway`). */
  centerY: number;
  /** Front-to-back thickness of the header fascia block. */
  depth?: number;
}

const EXTRUSION_OFFSETS_HIGH = [0.004, 0.008] as const;
const EXTRUSION_OFFSETS_BALANCED = [0.005] as const;

/**
 * Physical architectural entrance gate fascia displaying raised 3D extruded
 * `RRGI EXHIBITION 2026` lettering + exact existing geometric site emblem
 * from `public/favicon.svg`, plus a mirror-safe rear signage face.
 */
export function EntranceGateSign({
  tier,
  width,
  centerY,
  depth = 0.24,
}: EntranceGateSignProps) {
  const height = exhibitionBranding.entrance.fascia.height;
  const frontZ = depth / 2 + 0.002;
  const rearZ = -depth / 2 - 0.002;
  const isHigh = tier === 'HIGH';
  const isLow = tier === 'LOW';
  const castShadows = tier !== 'LOW';

  const housingGeo = useMemo(
    () =>
      isLow
        ? null
        : new RoundedBoxGeometry(width + 0.06, height + 0.05, depth - 0.02, 2, 0.014),
    [isLow, width, height, depth],
  );

  const colorTex = useMemo(
    () => acquireSignageTexture('gate-wordmark-color', 2560, 320, drawGateWordmarkColor, { anisotropy: 16 }),
    [],
  );
  const sideTex = useMemo(
    () => acquireSignageTexture('gate-wordmark-side', 2560, 320, drawGateWordmarkSide, { anisotropy: 16 }),
    [],
  );
  const shadowTex = useMemo(
    () => acquireSignageTexture('gate-wordmark-shadow', 2560, 320, drawGateWordmarkShadow, { anisotropy: 8 }),
    [],
  );

  useEffect(() => {
    return () => {
      housingGeo?.dispose();
    };
  }, [housingGeo]);

  useEffect(() => {
    return () => {
      releaseSignageTexture('gate-wordmark-color');
      releaseSignageTexture('gate-wordmark-side');
      releaseSignageTexture('gate-wordmark-shadow');
    };
  }, []);

  const sideOffsets = isHigh
    ? EXTRUSION_OFFSETS_HIGH
    : isLow
      ? ([] as const)
      : EXTRUSION_OFFSETS_BALANCED;
  const topLetterZ = frontZ + (isLow ? 0.006 : 0.012);

  return (
    <group name="EntranceGateFasciaSign" position={[0, centerY, 0]}>
      {/* Dark anodized architectural mounting bezel framing the ivory fascia */}
      {housingGeo ? (
        <mesh geometry={housingGeo} castShadow={castShadows} receiveShadow>
          <meshStandardMaterial
            color={exhibitionBranding.palette.navyPlate}
            roughness={0.56}
            metalness={0.34}
          />
        </mesh>
      ) : (
        <mesh>
          <boxGeometry args={[width + 0.04, height + 0.04, depth - 0.02]} />
          <meshStandardMaterial
            color={exhibitionBranding.palette.navyPlate}
            roughness={0.6}
            metalness={0.28}
          />
        </mesh>
      )}

      {/* Ivory matte fascia backing slab with official mark & orange datum hairline */}
      <mesh receiveShadow castShadow={castShadows}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={exhibitionBranding.palette.ivory}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>

      {/* Printed fascia plate (logo mark + recessed border + orange rule) */}
      <PhysicalSignageText
        name="GateFasciaBasePlate"
        cacheKey="gate-fascia-base"
        width={width - 0.02}
        height={height - 0.02}
        resolution={[2048, 256]}
        draw={drawGateFasciaBase}
        position={[0, 0, frontZ]}
        roughness={0.74}
        metalness={0.04}
        polygonOffset
      />

      {/* Soft physical contact shadow beneath raised letters */}
      <mesh name="GateWordmarkShadow" position={[0.004, -0.006, frontZ + 0.003]}>
        <planeGeometry args={[width - 0.02, height - 0.02]} />
        <meshBasicMaterial
          map={shadowTex}
          transparent
          opacity={0.34}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>

      {/* Subtle physical extrusion backing slices (tight offsets eliminate jagged fringe) */}
      {sideOffsets.map((zOff, idx) => (
        <mesh
          key={`extrude-${idx}`}
          name={`GateWordmarkExtrude-${idx}`}
          position={[0, 0, frontZ + zOff]}
        >
          <planeGeometry args={[width - 0.02, height - 0.02]} />
          <meshStandardMaterial
            map={sideTex}
            transparent
            opacity={0.92}
            depthWrite={false}
            roughness={0.56}
            metalness={0.28}
            polygonOffset
            polygonOffsetFactor={-1}
            polygonOffsetUnits={-1}
          />
        </mesh>
      ))}

      {/* Anti-aliased crisp front letter face (eliminates 1-bit alphaTest aliasing) */}
      <mesh name="GateWordmarkFrontFace" position={[0, 0, topLetterZ]}>
        <planeGeometry args={[width - 0.02, height - 0.02]} />
        <meshStandardMaterial
          map={colorTex}
          transparent
          depthWrite={false}
          roughness={0.42}
          metalness={0.12}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Mirror-safe rear face for interior / opposite-angle viewing */}
      <PhysicalSignageText
        name="GateFasciaRearFace"
        cacheKey="gate-fascia-rear"
        width={width - 0.02}
        height={height - 0.02}
        resolution={[1536, 192]}
        draw={drawGateRearFace}
        position={[0, 0, rearZ]}
        rotation={[0, Math.PI, 0]}
        roughness={0.76}
        metalness={0.04}
        polygonOffset
      />

      {/* Subtle top-edge aluminum weather cap */}
      {isHigh && (
        <mesh position={[0, height / 2 + 0.028, 0]}>
          <boxGeometry args={[width + 0.08, 0.018, depth + 0.02]} />
          <meshStandardMaterial
            color={exhibitionBranding.palette.metal}
            roughness={0.3}
            metalness={0.78}
          />
        </mesh>
      )}
    </group>
  );
}

export interface PillarBrandPlateProps {
  side: 'left' | 'right';
  columnX: number;
  columnDepth: number;
  centerY: number;
}

/**
 * Mounted vertical identification plates on both navy entrance pillars:
 *   Left pillar  -> RRGI (Warm Ivory)
 *   Right pillar -> 2026 (Signature Orange accent numerals)
 */
export function PillarBrandPlate({
  side,
  columnX,
  columnDepth,
  centerY,
}: PillarBrandPlateProps) {
  const isLeft = side === 'left';
  const text = isLeft
    ? exhibitionBranding.entrance.leftPillar
    : exhibitionBranding.entrance.rightPillar;
  const draw = useMemo(
    () => drawPillarVerticalPlate(text, !isLeft),
    [text, isLeft],
  );

  return (
    <group
      name={`GatewayPillarPlate-${side}`}
      position={[columnX, centerY, columnDepth / 2 + 0.008]}
    >
      {/* Thin aluminum mounting backing */}
      <mesh>
        <boxGeometry args={[0.142, 0.9, 0.012]} />
        <meshStandardMaterial
          color={exhibitionBranding.palette.charcoal}
          roughness={0.5}
          metalness={0.4}
        />
      </mesh>
      <PhysicalSignageText
        cacheKey={`pillar-plate-${side}`}
        width={0.132}
        height={0.88}
        resolution={[160, 1024]}
        draw={draw}
        position={[0, 0, 0.008]}
        roughness={0.62}
        metalness={0.08}
        polygonOffset
      />
    </group>
  );
}
