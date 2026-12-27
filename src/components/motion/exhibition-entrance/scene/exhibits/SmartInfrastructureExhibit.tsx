import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

/**
 * Booth E — Miniature smart infrastructure & structural bridge model
 * featuring twin towers, suspended deck, clean cables, and minimal massing blocks.
 */
export function SmartInfrastructureExhibit({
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
    <group name="Exhibit-SmartInfrastructure">
      {/* Grounded civil base tray */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.026, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.84, 0.052, 0.56]} />
        </mesh>
      </group>

      {/* Twin bridge towers + horizontal roadway deck */}
      <group ref={primaryRef}>
        <mesh
          position={[-0.22, 0.25, 0]}
          material={materials.ivory}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.06, 0.44, 0.2]} />
        </mesh>
        <mesh
          position={[0.22, 0.25, 0]}
          material={materials.ivory}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.06, 0.44, 0.2]} />
        </mesh>
        <mesh
          position={[0, 0.14, 0]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.8, 0.036, 0.16]} />
        </mesh>
      </group>

      {/* Minimal diagonal stay cables & adjacent civic massing block */}
      <group ref={secondaryRef}>
        {detail.showTracesAndLinks && (
          <>
            <mesh
              position={[-0.08, 0.28, 0.06]}
              rotation={[0, 0, -0.78]}
              material={materials.orange}
            >
              <boxGeometry args={[0.012, 0.3, 0.012]} />
            </mesh>
            <mesh
              position={[0.08, 0.28, 0.06]}
              rotation={[0, 0, 0.78]}
              material={materials.orange}
            >
              <boxGeometry args={[0.012, 0.3, 0.012]} />
            </mesh>
          </>
        )}
        {detail.showFineDetails && (
          <mesh
            position={[-0.28, 0.11, -0.18]}
            material={materials.ivory}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[0.14, 0.14, 0.12]} />
          </mesh>
        )}
      </group>

      <group ref={indicatorRef}>
        <mesh position={[-0.22, 0.49, 0]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
        <mesh position={[0.22, 0.49, 0]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
