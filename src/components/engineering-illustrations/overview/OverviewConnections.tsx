import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluatePulsePhase } from './animation/overviewMotionClock';
import { OVERVIEW_PATHWAYS, type PathwaySpec } from './config/overviewLayout';
import type { OverviewMaterials } from './config/overviewMaterials';
import type { IllustrationId } from '../types/illustration.types';

export interface OverviewConnectionsProps {
  materials: OverviewMaterials;
  timeRef: { current: number };
  hoveredDiscipline: IllustrationId | null;
}

interface PolylineSampler {
  spec: PathwaySpec;
  segments: { a: THREE.Vector3; b: THREE.Vector3; len: number; cumStart: number }[];
  totalLen: number;
}

function buildSampler(spec: PathwaySpec): PolylineSampler {
  const segments: PolylineSampler['segments'] = [];
  let totalLen = 0;
  for (let i = 0; i < spec.points.length - 1; i++) {
    const a = new THREE.Vector3(...spec.points[i]);
    const b = new THREE.Vector3(...spec.points[i + 1]);
    const len = a.distanceTo(b);
    segments.push({ a, b, len, cumStart: totalLen });
    totalLen += len;
  }
  return { spec, segments, totalLen: Math.max(0.001, totalLen) };
}

function samplePoint(sampler: PolylineSampler, u: number, out: THREE.Vector3): THREE.Vector3 {
  const target = u * sampler.totalLen;
  for (let i = 0; i < sampler.segments.length; i++) {
    const seg = sampler.segments[i];
    if (target <= seg.cumStart + seg.len || i === sampler.segments.length - 1) {
      const local = seg.len > 0 ? Math.max(0, Math.min(1, (target - seg.cumStart) / seg.len)) : 0;
      return out.lerpVectors(seg.a, seg.b, local);
    }
  }
  return out;
}

/**
 * Organized orthogonal copper traces + engraved graphite pathways linking
 * all six peripheral disciplines into the central Computing & AI coordination hub.
 * Pulses animate deterministically on the single 24.0s clock (4.0s period).
 */
export function OverviewConnections({
  materials,
  timeRef,
  hoveredDiscipline,
}: OverviewConnectionsProps) {
  const samplers = useMemo(() => OVERVIEW_PATHWAYS.map(buildSampler), []);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const tmpPos = useRef(new THREE.Vector3());

  useFrame(() => {
    const t = timeRef.current;
    for (let i = 0; i < samplers.length; i++) {
      const mesh = pulseRefs.current[i];
      if (!mesh) continue;
      const sampler = samplers[i];
      const u = evaluatePulsePhase(t, 4.0, sampler.spec.phaseOffset);
      samplePoint(sampler, u, tmpPos.current);
      mesh.position.set(tmpPos.current.x, 0.015, tmpPos.current.z);
      const isHi = hoveredDiscipline === sampler.spec.disciplineId;
      const s = isHi ? 1.45 : 0.85 + Math.sin(u * Math.PI) * 0.35;
      mesh.scale.set(s, 1, s);
    }
  });

  return (
    <group name="OverviewConnections">
      {samplers.map((sampler, pIdx) => {
        const isHi = hoveredDiscipline === sampler.spec.disciplineId;
        const startPt = sampler.spec.points[0];
        const endPt = sampler.spec.points[sampler.spec.points.length - 1];
        return (
          <group key={sampler.spec.id}>
            {sampler.segments.map((seg, sIdx) => {
              const cx = (seg.a.x + seg.b.x) * 0.5;
              const cz = (seg.a.z + seg.b.z) * 0.5;
              const dx = Math.abs(seg.b.x - seg.a.x);
              const dz = Math.abs(seg.b.z - seg.a.z);
              const isHoriz = dx >= dz;
              return (
                <group key={sIdx}>
                  {/* Engraved graphite trough */}
                  <mesh position={[cx, 0.002, cz]} material={materials.channelDark}>
                    <boxGeometry args={[isHoriz ? dx + 0.068 : 0.068, 0.004, isHoriz ? 0.068 : dz + 0.068]} />
                  </mesh>
                  {/* Muted copper inlay trace */}
                  <mesh
                    position={[cx, 0.006, cz]}
                    material={isHi ? materials.orangeAccent : materials.copper}
                  >
                    <boxGeometry args={[isHoriz ? dx + 0.022 : 0.022, 0.006, isHoriz ? 0.022 : dz + 0.022]} />
                  </mesh>
                </group>
              );
            })}

            {/* Terminal connection pads */}
            <mesh position={[startPt[0], 0.009, startPt[2]]} material={materials.aluminum}>
              <cylinderGeometry args={[0.04, 0.046, 0.012, 12]} />
            </mesh>
            <mesh position={[endPt[0], 0.009, endPt[2]]} material={materials.copper}>
              <cylinderGeometry args={[0.036, 0.042, 0.012, 12]} />
            </mesh>

            {/* Restrained traveling orange signal pulse */}
            <mesh
              ref={(el) => {
                pulseRefs.current[pIdx] = el;
              }}
              position={[startPt[0], 0.015, startPt[2]]}
              material={materials.orangePulse}
            >
              <boxGeometry args={[0.065, 0.012, 0.065]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
