import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';

export interface RendererStatsSnapshot {
  readonly calls: number;
  readonly triangles: number;
  readonly lines: number;
  readonly points: number;
  readonly geometries: number;
  readonly textures: number;
}

export interface DevRendererStatsProps {
  /** Throttled observer (max once per 500ms — zero per-frame React churn). */
  onStats?: (snapshot: RendererStatsSnapshot) => void;
}

/**
 * Strictly DEV-only headless probe reporting real `WebGLRenderer.info` metrics
 * (draw calls, triangles, lines, geometries, textures) without modifying scene
 * state or adding production overhead.
 */
export function DevRendererStats({ onStats }: DevRendererStatsProps) {
  const { get } = useThree();
  const cbRef = useRef(onStats);

  useEffect(() => {
    cbRef.current = onStats;
  });

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const sample = () => {
      const { gl } = get();
      cbRef.current?.({
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        lines: gl.info.render.lines,
        points: gl.info.render.points,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      });
    };

    const initialTimer = window.setTimeout(sample, 180);
    const interval = window.setInterval(sample, 650);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [get]);

  return null;
}
