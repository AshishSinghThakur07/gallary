import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ILLUSTRATION_PALETTE } from '../../config/illustrationConfig';
import { ELECTRONICS_LAYOUT } from './electronicsConfig';
import type { ElectronicsFrameState } from './electronicsTimeline';

export interface WirelessWavefrontsProps {
  frameRef: { current: ElectronicsFrameState };
}

/**
 * Restrained conceptual wireless radio-wave visualization: 4 concentric
 * translucent torus arcs propagating deterministically from the TX antenna
 * midpoint directly toward the RX antenna midpoint (zero particles or beams).
 */
export function WirelessWavefronts({ frameRef }: WirelessWavefrontsProps) {
  const { origin, dirYaw, spanDist } = useMemo(() => {
    const a = ELECTRONICS_LAYOUT.txAntennaWorldMid;
    const b = ELECTRONICS_LAYOUT.rxAntennaWorldMid;
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    return {
      origin: new THREE.Vector3(a[0], a[1], a[2]),
      // Direction yaw in XZ plane pointing local +X toward RX antenna
      dirYaw: Math.atan2(-dz, dx),
      spanDist: Math.hypot(dx, dz),
    };
  }, []);

  const groupRef = useRef<THREE.Group>(null);
  const arcRefs = useRef<Array<THREE.Mesh | null>>([null, null, null, null]);
  const arcMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([null, null, null, null]);

  const arcGeom = useMemo(
    () => new THREE.TorusGeometry(1, 0.011, 8, 28, Math.PI * 0.44),
    [],
  );

  const arcMats = useMemo(
    () =>
      [0, 1, 2, 3].map(
        () =>
          new THREE.MeshBasicMaterial({
            color: ILLUSTRATION_PALETTE.orange,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
      ),
    [],
  );

  useEffect(() => {
    arcMatRefs.current = arcMats;
    return () => {
      arcMatRefs.current = [];
      arcGeom.dispose();
      arcMats.forEach((m) => m.dispose());
    };
  }, [arcGeom, arcMats]);

  useFrame(() => {
    const f = frameRef.current;
    const vis = f.rfWaveEnvelope > 0.01;
    if (groupRef.current) groupRef.current.visible = vis;
    if (!vis) return;

    for (let i = 0; i < 4; i++) {
      const m = arcRefs.current[i];
      const mat = arcMatRefs.current[i];
      // Staggered repeating phase 0..1 across 4 wavefronts
      const u = (f.rfWavePhase + i * 0.25) % 1;
      const radius = 0.08 + u * (spanDist + 0.08);
      if (m) {
        m.scale.set(radius, radius, 1);
      }
      if (mat) {
        const edgeFade = Math.sin(u * Math.PI);
        mat.opacity = edgeFade * f.rfWaveEnvelope * 0.72;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      name="ConceptualWirelessWavefronts"
      position={[origin.x, origin.y, origin.z]}
      rotation={[0, dirYaw, 0]}
      visible={false}
    >
      {/* Rotate torus arc center strictly along local +X toward RX antenna */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={`arc-${i}`}
          ref={(el) => {
            arcRefs.current[i] = el;
          }}
          geometry={arcGeom}
          material={arcMats[i]}
          rotation={[0, 0, -Math.PI * 0.22]}
          renderOrder={3}
        />
      ))}
    </group>
  );
}
