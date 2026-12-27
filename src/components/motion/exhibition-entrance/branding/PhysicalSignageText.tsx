import { useEffect, useMemo } from 'react';
import {
  acquireSignageTexture,
  releaseSignageTexture,
} from './signageTextures';

export interface SignagePlateProps {
  /** Stable cache key for ref-counted CanvasTexture reuse. */
  cacheKey: string;
  /** Physical width in world units. */
  width: number;
  /** Physical height in world units. */
  height: number;
  /** Canvas pixel dimensions (high resolution keeps text sharp close-up). */
  resolution?: readonly [number, number];
  /** Painter callback executed once per cache miss (+ font-ready redraw). */
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  position?: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  roughness?: number;
  metalness?: number;
  transparent?: boolean;
  depthWrite?: boolean;
  polygonOffset?: boolean;
  receiveShadow?: boolean;
  name?: string;
}

/**
 * Reusable surface-aligned physical signage graphic plane backed by a cached,
 * ref-counted `CanvasTexture` using the site's bundled Space Grotesk & Manrope
 * variable webfonts (zero external CDN fetches, zero z-fighting).
 */
export function PhysicalSignageText({
  cacheKey,
  width,
  height,
  resolution = [512, 256],
  draw,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  roughness = 0.72,
  metalness = 0.04,
  transparent = false,
  depthWrite = true,
  polygonOffset = false,
  receiveShadow = true,
  name,
}: SignagePlateProps) {
  const [resW, resH] = resolution;

  const texture = useMemo(
    () => acquireSignageTexture(cacheKey, resW, resH, draw),
    [cacheKey, resW, resH, draw],
  );

  useEffect(() => {
    return () => {
      releaseSignageTexture(cacheKey);
    };
  }, [cacheKey]);

  return (
    <mesh
      name={name}
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      receiveShadow={receiveShadow}
    >
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        roughness={roughness}
        metalness={metalness}
        transparent={transparent}
        depthWrite={depthWrite}
        polygonOffset={polygonOffset}
        polygonOffsetFactor={polygonOffset ? -1 : 0}
        polygonOffsetUnits={polygonOffset ? -1 : 0}
      />
    </mesh>
  );
}
