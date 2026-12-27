import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

/**
 * Booth C — Original miniature satellite on a display mount with deployable
 * twin solar wings and tilted communication dish.
 */
export function SatelliteExhibit({ tier, materials, onRefsReady }: SingleExhibitProps) {
  const detail = EXHIBIT_QUALITY_DETAILS[tier];
  const baseRef = useRef<THREE.Group>(null);
  const primaryRef = useRef<THREE.Group>(null);
  const wingLeftRef = useRef<THREE.Group>(null);
  const wingRightRef = useRef<THREE.Group>(null);
  const secondaryRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      baseGroup: baseRef.current,
      primaryGroup: primaryRef.current,
      secondaryGroup: secondaryRef.current,
      solarWingLeft: wingLeftRef.current,
      solarWingRight: wingRightRef.current,
      indicatorGroup: indicatorRef.current,
    });
  }, [onRefsReady]);

  return (
    <group name="Exhibit-Satellite">
      {/* Exhibition mount pedestal stem */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.03, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <cylinderGeometry args={[0.16, 0.2, 0.06, 12]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={materials.brushedMetal}>
          <cylinderGeometry args={[0.024, 0.028, 0.3, 10]} />
        </mesh>
      </group>

      {/* Central bus body + deploying wings */}
      <group ref={primaryRef} position={[0, 0.42, 0]} rotation={[-0.18, 0.25, 0]}>
        <mesh
          material={materials.ivory}
          castShadow={detail.castShadows}
        >
          <cylinderGeometry args={[0.13, 0.13, 0.22, 8]} />
        </mesh>

        {/* Left unfolding solar array */}
        <group ref={wingLeftRef} position={[-0.14, 0, 0]}>
          <mesh position={[-0.18, 0, 0]} material={materials.solarPanel} castShadow={detail.castShadows}>
            <boxGeometry args={[0.3, 0.014, 0.18]} />
          </mesh>
          <mesh position={[-0.04, 0, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[0.08, 0.02, 0.03]} />
          </mesh>
        </group>

        {/* Right unfolding solar array */}
        <group ref={wingRightRef} position={[0.14, 0, 0]}>
          <mesh position={[0.18, 0, 0]} material={materials.solarPanel} castShadow={detail.castShadows}>
            <boxGeometry args={[0.3, 0.014, 0.18]} />
          </mesh>
          <mesh position={[0.04, 0, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[0.08, 0.02, 0.03]} />
          </mesh>
        </group>
      </group>

      {/* Communication dish */}
      <group ref={secondaryRef}>
        <mesh
          position={[0.06, 0.56, 0.06]}
          rotation={[0.55, 0.2, 0]}
          material={materials.brushedMetal}
        >
          <coneGeometry args={[0.095, 0.055, 14]} />
        </mesh>
      </group>

      <group ref={indicatorRef}>
        <mesh position={[0, 0.62, 0]} material={materials.indicator}>
          <sphereGeometry args={[0.024, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
