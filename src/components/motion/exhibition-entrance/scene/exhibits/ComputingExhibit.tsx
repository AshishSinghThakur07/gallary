import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

/**
 * Booth F — Tangible AI & computing rack exhibit with sliding hardware blades,
 * translucent architectural processor cube, and clean status indicators.
 */
export function ComputingExhibit({ tier, materials, onRefsReady }: SingleExhibitProps) {
  const detail = EXHIBIT_QUALITY_DETAILS[tier];
  const baseRef = useRef<THREE.Group>(null);
  const primaryRef = useRef<THREE.Group>(null);
  const blade1Ref = useRef<THREE.Group>(null);
  const blade2Ref = useRef<THREE.Group>(null);
  const blade3Ref = useRef<THREE.Group>(null);
  const secondaryRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      baseGroup: baseRef.current,
      primaryGroup: primaryRef.current,
      secondaryGroup: secondaryRef.current,
      computeBlades: [blade1Ref.current, blade2Ref.current, blade3Ref.current],
      indicatorGroup: indicatorRef.current,
    });
  }, [onRefsReady]);

  return (
    <group name="Exhibit-Computing">
      {/* Grounded server rack base */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.03, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.54, 0.06, 0.44]} />
        </mesh>
      </group>

      {/* Main outer rack housing + 3 sliding compute blade modules */}
      <group ref={primaryRef}>
        {/* Left & right side chassis panels */}
        <mesh
          position={[-0.22, 0.28, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.04, 0.44, 0.38]} />
        </mesh>
        <mesh
          position={[0.22, 0.28, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.04, 0.44, 0.38]} />
        </mesh>
        {/* Top cap */}
        <mesh position={[0, 0.51, 0]} material={materials.ivory} castShadow={detail.castShadows}>
          <boxGeometry args={[0.48, 0.036, 0.4]} />
        </mesh>

        {/* Sliding blades */}
        {[
          { ref: blade1Ref, y: 0.16 },
          { ref: blade2Ref, y: 0.28 },
          { ref: blade3Ref, y: 0.4 },
        ].map(({ ref, y }, idx) => (
          <group key={idx} ref={ref}>
            <mesh position={[0, y, 0]} material={materials.brushedMetal}>
              <boxGeometry args={[0.38, 0.08, 0.34]} />
            </mesh>
            {detail.showFineDetails && (
              <mesh position={[0, y, 0.175]} material={materials.orange}>
                <boxGeometry args={[0.14, 0.016, 0.01]} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Top processor-inspired translucent showcase node */}
      <group ref={secondaryRef}>
        <mesh position={[0, 0.62, 0]} material={materials.glassDisplay}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
        </mesh>
        <mesh position={[0, 0.62, 0]} material={materials.darkIndustrial}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
        </mesh>
      </group>

      <group ref={indicatorRef}>
        <mesh position={[0.15, 0.55, 0.15]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
