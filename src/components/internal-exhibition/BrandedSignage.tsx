import { useEffect, useMemo } from 'react';
import {
  acquireInternalTexture,
  releaseInternalTexture,
} from './signageCanvas';

export interface BrandedSignageProps {
  cacheKey: string;
  width: number;
  height: number;
  resolution?: readonly [number, number];
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  position?: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  roughness?: number;
  metalness?: number;
  name?: string;
}

/**
 * Physical cached signage panel shared across all internal 3D scenes.
 */
export function BrandedSignage({
  cacheKey,
  width,
  height,
  resolution = [1024, 256],
  draw,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  roughness = 0.72,
  metalness = 0.04,
  name,
}: BrandedSignageProps) {
  const [rw, rh] = resolution;
  const texture = useMemo(
    () => acquireInternalTexture(cacheKey, rw, rh, draw),
    [cacheKey, rw, rh, draw],
  );

  useEffect(() => {
    return () => {
      releaseInternalTexture(cacheKey);
    };
  }, [cacheKey]);

  return (
    <mesh
      name={name}
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      receiveShadow
    >
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        roughness={roughness}
        metalness={metalness}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  );
}
