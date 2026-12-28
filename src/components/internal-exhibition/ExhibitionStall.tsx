import { useMemo, type ReactNode } from 'react';
import { BrandedSignage } from './BrandedSignage';
import { INTERNAL_SCENE_TOKENS } from './exhibitionVisualTokens';
import { paintFasciaBanner } from './signageCanvas';

export interface ExhibitionStallProps {
  id: string;
  code: string;
  kind?: 'ZONE' | 'SUBJECT';
  title: string;
  position: readonly [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  height?: number;
  accentColor?: string;
  children?: ReactNode;
}

/**
 * Reusable architectural stall matching the finalized preloader's industrial
 * navy pillars, matte ivory rear wall, overhead frame, branded fascia header,
 * display counter/pedestal, and Signature Orange reveal trim.
 */
export function ExhibitionStall({
  id,
  code,
  kind = 'ZONE',
  title,
  position,
  rotationY = 0,
  width = 2.5,
  depth = 1.7,
  height = 1.9,
  accentColor = INTERNAL_SCENE_TOKENS.palette.signatureOrange,
  children,
}: ExhibitionStallProps) {
  const { materials } = INTERNAL_SCENE_TOKENS;
  const hw = width / 2;
  const hd = depth / 2;

  const drawHeader = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintFasciaBanner(ctx, w, h, title, `${code} · RRGI EXHIBITION 2026`, 'ivory'),
    [code, title],
  );

  const drawWall = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintFasciaBanner(ctx, w, h, title, `${kind} ${code}`, 'navy'),
    [code, kind, title],
  );

  return (
    <group
      name={`InternalStall-${code}`}
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
    >
      {/* Grounded booth foundation pad */}
      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.14, 0.08, depth + 0.14]} />
        <meshStandardMaterial {...materials.ivory} />
      </mesh>

      {/* Four structural dark industrial pillars */}
      {[
        [-hw + 0.06, -hd + 0.06],
        [hw - 0.06, -hd + 0.06],
        [-hw + 0.06, hd - 0.06],
        [hw - 0.06, hd - 0.06],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, height / 2 + 0.08, pz]} castShadow receiveShadow>
          <boxGeometry args={[0.09, height, 0.09]} />
          <meshStandardMaterial {...materials.charcoal} />
        </mesh>
      ))}

      {/* Matte ivory rear wall */}
      <mesh position={[0, height / 2 + 0.08, -hd + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.08, height - 0.04, 0.08]} />
        <meshStandardMaterial {...materials.ivoryWall} />
      </mesh>

      {/* Printed rear wall identity graphic */}
      <BrandedSignage
        cacheKey={`internal-wall-${id}`}
        width={width * 0.84}
        height={height * 0.42}
        resolution={[1024, 384]}
        draw={drawWall}
        position={[0, height * 0.64 + 0.08, -hd + 0.105]}
      />

      {/* Overhead perimeter tie beams */}
      <mesh position={[0, height + 0.08, -hd + 0.06]} castShadow>
        <boxGeometry args={[width, 0.08, 0.09]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>
      <mesh position={[0, height + 0.08, hd - 0.06]} castShadow>
        <boxGeometry args={[width, 0.08, 0.09]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>
      <mesh position={[-hw + 0.06, height + 0.08, 0]} castShadow>
        <boxGeometry args={[0.09, 0.08, depth]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>
      <mesh position={[hw - 0.06, height + 0.08, 0]} castShadow>
        <boxGeometry args={[0.09, 0.08, depth]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>

      {/* Branded physical stall header fascia */}
      <group position={[0, height + 0.25, hd - 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[width * 0.9, 0.28, 0.06]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        <BrandedSignage
          cacheKey={`internal-header-${id}`}
          width={width * 0.86}
          height={0.24}
          resolution={[1024, 224]}
          draw={drawHeader}
          position={[0, 0, 0.032]}
        />
      </group>

      {/* Subtle accent reveal along front edge */}
      <mesh position={[0, 0.085, hd + 0.075]}>
        <boxGeometry args={[width * 0.56, 0.02, 0.016]} />
        <meshStandardMaterial color={accentColor} roughness={0.38} metalness={0.14} />
      </mesh>

      {/* Category-specific 3D exhibit model slot */}
      <group position={[0, 0.08, 0.08]}>{children}</group>
    </group>
  );
}
