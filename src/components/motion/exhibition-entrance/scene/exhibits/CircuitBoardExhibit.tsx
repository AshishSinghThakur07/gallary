import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { EXHIBIT_QUALITY_DETAILS } from '../../config/exhibitConfig';
import type { SingleExhibitProps } from './RoboticsExhibit';

const IC_OFFSETS: ReadonlyArray<[number, number]> = [
  [-0.25, -0.17],
  [0.25, -0.17],
  [-0.25, 0.17],
  [0.25, 0.17],
];

const SMD_CAP_OFFSETS: ReadonlyArray<[number, number]> = [
  [-0.14, 0.21],
  [-0.08, 0.21],
  [0.08, 0.21],
  [0.14, 0.21],
  [-0.2, 0.04],
  [-0.2, -0.04],
  [0.2, 0.04],
  [0.2, -0.04],
];

/**
 * Booth D — Studio close-up-grade miniature motherboard with matte dark emerald
 * solder mask, gold ZIF socket retention frame, SMD capacitor banks, copper
 * traces, and restrained completion LEDs.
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
      {/* Matte PCB Solder-Mask Substrate */}
      <group ref={baseRef}>
        <mesh
          position={[0, 0.036, 0]}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[0.8, 0.056, 0.64]} />
          <meshStandardMaterial color="#18312B" roughness={0.58} metalness={0.14} />
        </mesh>
      </group>

      {/* Gold-plated ZIF CPU Socket Frame & Perimeter IC Packages */}
      <group ref={primaryRef}>
        {/* Outer brushed aluminum retention bezel */}
        <mesh position={[0, 0.072, 0]} material={materials.brushedMetal} receiveShadow>
          <boxGeometry args={[0.29, 0.022, 0.29]} />
        </mesh>
        {/* Dark inner socket recess */}
        <mesh position={[0, 0.082, 0]}>
          <boxGeometry args={[0.236, 0.008, 0.236]} />
          <meshStandardMaterial color="#14181E" roughness={0.78} metalness={0.22} />
        </mesh>

        {IC_OFFSETS.map(([x, z], idx) => (
          <mesh
            key={idx}
            position={[x, 0.084, z]}
            material={materials.darkIndustrial}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[0.115, 0.038, 0.095]} />
          </mesh>
        ))}

        {/* Small SMD capacitor array */}
        {detail.showFineDetails &&
          SMD_CAP_OFFSETS.map(([x, z], idx) => (
            <mesh key={`cap-${idx}`} position={[x, 0.074, z]}>
              <boxGeometry args={[0.026, 0.022, 0.026]} />
              <meshStandardMaterial color="#C8A25A" roughness={0.34} metalness={0.78} />
            </mesh>
          ))}
      </group>

      {/* Copper/orange routed bus traces & aluminum I/O heatsink bar */}
      <group ref={secondaryRef}>
        {detail.showTracesAndLinks && (
          <>
            <mesh position={[-0.2, 0.068, 0]} material={materials.orange}>
              <boxGeometry args={[0.22, 0.006, 0.018]} />
            </mesh>
            <mesh position={[0.2, 0.068, 0]} material={materials.orange}>
              <boxGeometry args={[0.22, 0.006, 0.018]} />
            </mesh>
            <mesh position={[0, 0.068, -0.2]} material={materials.orange}>
              <boxGeometry args={[0.018, 0.006, 0.18]} />
            </mesh>
            <mesh position={[0, 0.068, 0.2]} material={materials.orange}>
              <boxGeometry args={[0.018, 0.006, 0.18]} />
            </mesh>
          </>
        )}
        {detail.showFineDetails && (
          <mesh position={[0, 0.086, -0.285]} material={materials.brushedMetal} castShadow>
            <boxGeometry args={[0.46, 0.044, 0.048]} />
          </mesh>
        )}
      </group>

      {/* Restrained PCB status LEDs */}
      <group ref={indicatorRef}>
        <mesh position={[-0.33, 0.076, 0.24]} material={materials.indicator}>
          <sphereGeometry args={[0.016, 8, 8]} />
        </mesh>
        <mesh position={[0.33, 0.076, 0.24]} material={materials.indicator}>
          <sphereGeometry args={[0.016, 8, 8]} />
        </mesh>
      </group>
    </group>
  );
}
