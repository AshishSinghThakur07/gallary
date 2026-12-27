import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

/**
 * Booth D — Oversized miniature circuit board substrate with procedural orange
 * traces, IC packages, and central CPU socket reserved for AN-08 robotic placement.
 */
export function CircuitBoardExhibit({
  tier,
  materials,
  onRefsReady,
}: SingleExhibitProps) {
  const detail = EXHIBIT_QUALITY_DETAILS[tier];
  const baseRef = useRef<THREE.Group>(null);
  const primaryRef = useRef<THREE.Group>(null);
  const secondaryRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      baseGroup: baseRef.current,
      primaryGroup: primaryRef.current,
      secondaryGroup: secondaryRef.current,
      indicatorGroup: indicatorRef.current,
    });
  }, [onRefsReady]);

  return (
    <group name="Exhibit-CircuitBoard">
      {/* PCB Substrate */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.04, 0]}
          material={materials.pcbSubstrate}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.76, 0.056, 0.6]} />
        </mesh>
      </group>

      {/* Central socket frame (processor package placed by AN-08 robotic arm) + perimeter ICs */}
      <group ref={primaryRef}>
        <mesh position={[0, 0.085, 0]} material={materials.brushedMetal}>
          <boxGeometry args={[0.26, 0.036, 0.26]} />
        </mesh>
        {/* Four supporting IC packages */}
        {[
          [-0.24, -0.16],
          [0.24, -0.16],
          [-0.24, 0.16],
          [0.24, 0.16],
        ].map(([x, z], idx) => (
          <mesh
            key={idx}
            position={[x, 0.088, z]}
            material={materials.darkIndustrial}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[0.12, 0.042, 0.1]} />
          </mesh>
        ))}
      </group>

      {/* Decorative procedural circuit traces & metallic pin header */}
      <group ref={secondaryRef}>
        {detail.showTracesAndLinks && (
          <>
            <mesh position={[-0.18, 0.072, 0]} material={materials.orange}>
              <boxGeometry args={[0.24, 0.008, 0.022]} />
            </mesh>
            <mesh position={[0.18, 0.072, 0]} material={materials.orange}>
              <boxGeometry args={[0.24, 0.008, 0.022]} />
            </mesh>
            <mesh position={[0, 0.072, -0.18]} material={materials.orange}>
              <boxGeometry args={[0.022, 0.008, 0.2]} />
            </mesh>
            <mesh position={[0, 0.072, 0.18]} material={materials.orange}>
              <boxGeometry args={[0.022, 0.008, 0.2]} />
            </mesh>
          </>
        )}
        {detail.showFineDetails && (
          <mesh position={[0, 0.085, 0.27]} material={materials.ivory}>
            <boxGeometry args={[0.42, 0.032, 0.04]} />
          </mesh>
        )}
      </group>

      <group ref={indicatorRef}>
        <mesh position={[-0.31, 0.082, -0.22]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
        <mesh position={[0.31, 0.082, -0.22]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
