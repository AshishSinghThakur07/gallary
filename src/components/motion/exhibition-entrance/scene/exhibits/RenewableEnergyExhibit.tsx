import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

/**
 * Booth B — Renewable energy exhibit pairing a miniature wind turbine
 * (tower, nacelle, hub, 3 balanced blades) with a compact angled solar array.
 */
export function RenewableEnergyExhibit({
  tier,
  materials,
  onRefsReady,
}: SingleExhibitProps) {
  const detail = EXHIBIT_QUALITY_DETAILS[tier];
  const baseRef = useRef<THREE.Group>(null);
  const primaryRef = useRef<THREE.Group>(null);
  const secondaryRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);
  const indicatorRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      baseGroup: baseRef.current,
      primaryGroup: primaryRef.current,
      secondaryGroup: secondaryRef.current,
      turbineRotor: rotorRef.current,
      indicatorGroup: indicatorRef.current,
    });
  }, [onRefsReady]);

  return (
    <group name="Exhibit-RenewableEnergy">
      {/* Grounded exhibition tray */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.028, 0]}
          material={materials.darkIndustrial}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.76, 0.056, 0.56]} />
        </mesh>
      </group>

      {/* Wind turbine tower + nacelle + 3-blade rotor */}
      <group ref={primaryRef}>
        <mesh
          position={[-0.18, 0.42, -0.06]}
          material={materials.ivory}
          castShadow={detail.castShadows}
        >
          <cylinderGeometry args={[0.024, 0.046, 0.74, 12]} />
        </mesh>
        <mesh
          position={[-0.18, 0.79, -0.02]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.brushedMetal}
          castShadow={detail.castShadows}
        >
          <cylinderGeometry args={[0.036, 0.036, 0.14, 10]} />
        </mesh>

        {/* Rotor hub & 3 balanced blades */}
        <group ref={rotorRef} position={[-0.18, 0.79, 0.06]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.orange}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 10]} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, idx) => (
            <group key={idx} rotation={[0, 0, angle]}>
              <mesh
                position={[0, 0.16, 0]}
                material={materials.ivory}
                castShadow={detail.castShadows}
              >
                <boxGeometry args={[0.028, 0.28, 0.012]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Compact tilted photovoltaic solar panel array + storage box */}
      <group ref={secondaryRef}>
        <mesh
          position={[0.18, 0.18, 0.08]}
          rotation={[-0.45, 0, 0]}
          material={materials.solarPanel}
          castShadow={detail.castShadows}
        >
          <boxGeometry args={[0.34, 0.022, 0.28]} />
        </mesh>
        <mesh position={[0.18, 0.11, 0.08]} material={materials.brushedMetal}>
          <boxGeometry args={[0.04, 0.12, 0.04]} />
        </mesh>
        {detail.showFineDetails && (
          <>
            <mesh position={[0.18, 0.194, 0.08]} rotation={[-0.45, 0, 0]} material={materials.orange}>
              <boxGeometry args={[0.34, 0.004, 0.012]} />
            </mesh>
            <mesh position={[0.2, 0.11, -0.16]} material={materials.ivory}>
              <boxGeometry args={[0.16, 0.11, 0.12]} />
            </mesh>
          </>
        )}
      </group>

      <group ref={indicatorRef}>
        <mesh position={[0.2, 0.18, -0.16]} material={materials.indicator}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
