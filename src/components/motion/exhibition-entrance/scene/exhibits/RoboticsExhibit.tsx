import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import type { ExhibitAnimationRefs } from '../../animation/exhibitAssemblyTimeline';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { SharedExhibitMaterials } from './ScientificExhibits';

export interface SingleExhibitProps {
  tier: RenderingQualityTier;
  materials: SharedExhibitMaterials;
  onRefsReady?: (refs: ExhibitAnimationRefs) => void;
}

/**
 * Booth A — Original miniature engineering robot display model.
 * Upper turret socket remains available for AN-08 robotic sensor placement.
 */
export function RoboticsExhibit({ tier, materials, onRefsReady }: SingleExhibitProps) {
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
    <group name="Exhibit-Robotics">
      {/* Base turret platform */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.05, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <cylinderGeometry args={[0.26, 0.3, 0.1, 16]} />
        </mesh>
      </group>

      {/* Main articulated torso & shoulder joints */}
      <group ref={primaryRef}>
        <mesh
          position={[0, 0.24, 0]}
          material={materials.ivory}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.32, 0.28, 0.24]} />
        </mesh>
        <mesh
          position={[0, 0.42, 0]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
        >
          <cylinderGeometry args={[0.1, 0.12, 0.09, 12]} />
        </mesh>
      </group>

      {/* Twin side manipulator struts */}
      <group ref={secondaryRef}>
        <mesh
          position={[-0.2, 0.28, 0.06]}
          rotation={[0.35, 0, 0.14]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.06, 0.32, 0.07]} />
        </mesh>
        <mesh
          position={[0.2, 0.28, 0.06]}
          rotation={[0.35, 0, -0.14]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.06, 0.32, 0.07]} />
        </mesh>
        {detail.showFineDetails && (
          <mesh position={[0, 0.24, 0.125]} material={materials.orange}>
            <boxGeometry args={[0.18, 0.04, 0.02]} />
          </mesh>
        )}
      </group>

      {/* Small activation indicator */}
      <group ref={indicatorRef}>
        <mesh position={[0, 0.5, 0.06]} material={materials.indicator}>
          <sphereGeometry args={[0.032, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
