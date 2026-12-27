import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ExhibitCounterLabel } from '../../branding/ExhibitCounterLabel';
import { exhibitionBranding } from '../../branding/ExhibitionBranding';
import { ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { ROBOT_PLACEMENT_CONFIG, ROBOTICS_QUALITY_DETAILS } from '../../config/roboticsConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface PickupStationProps {
  tier: RenderingQualityTier;
}

const GUIDE_CORNERS: ReadonlyArray<[number, number]> = [
  [-0.145, -0.145],
  [0.145, -0.145],
  [-0.145, 0.145],
  [0.145, 0.145],
];

/**
 * Precision CNC-machined component preparation jig cradling the processor
 * package prior to pickup by the industrial robotic arm.
 */
export function PickupStation({ tier }: PickupStationProps) {
  const detail = ROBOTICS_QUALITY_DETAILS[tier];
  const [px, py, pz] = ROBOT_PLACEMENT_CONFIG.pickupStationWorldPos;
  const h = ROBOT_PLACEMENT_CONFIG.pickupTrayHeight;
  const ivory = ENTRANCE_MATERIAL_TOKENS.premiumIvory;
  const orange = ENTRANCE_MATERIAL_TOKENS.signatureOrangeAccent;

  const geos = useMemo(() => {
    const column = new RoundedBoxGeometry(0.36, h - 0.08, 0.36, 2, 0.02);
    const tray = new RoundedBoxGeometry(0.5, 0.048, 0.5, 2, 0.012);
    return { column, tray };
  }, [h]);

  useEffect(() => {
    return () => {
      geos.column.dispose();
      geos.tray.dispose();
    };
  }, [geos]);

  return (
    <group name="RoboticPickupStation" position={[px, py, pz]}>
      {/* Grounded steel base plate */}
      <mesh
        position={[0, 0.018, 0]}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <boxGeometry args={[0.48, 0.036, 0.48]} />
        <meshStandardMaterial color="#171A20" roughness={0.42} metalness={0.68} />
      </mesh>

      {/* Anodized dark navy workstation column */}
      <mesh
        geometry={geos.column}
        position={[0, (h - 0.08) / 2 + 0.034, 0]}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <meshStandardMaterial color="#243354" roughness={0.48} metalness={0.45} />
      </mesh>

      {/* Warm Ivory ESD tray surface */}
      <mesh
        geometry={geos.tray}
        position={[0, h - 0.024, 0]}
        castShadow={detail.castShadows}
        receiveShadow={detail.receiveShadows}
      >
        <meshStandardMaterial
          color={ivory.color}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>

      {/* Machined corner locating pins framing the CPU footprint cleanly */}
      {detail.showJointCaps &&
        GUIDE_CORNERS.map(([gx, gz], idx) => (
          <mesh key={idx} position={[gx, h + 0.014, gz]}>
            <cylinderGeometry args={[0.012, 0.012, 0.028, 10]} />
            <meshStandardMaterial color="#9BA4B0" roughness={0.26} metalness={0.88} />
          </mesh>
        ))}

      {/* Subtle recessed Signature Orange datum bar */}
      <mesh position={[0, h + 0.002, 0.2]}>
        <boxGeometry args={[0.28, 0.006, 0.022]} />
        <meshStandardMaterial
          color={orange.color}
          roughness={0.4}
          metalness={0.14}
        />
      </mesh>

      {/* Industrial workstation identification plate facing pickup close-up */}
      <ExhibitCounterLabel
        name="PickupStationLabel"
        cacheKey="pickup-station-label"
        stallId={exhibitionBranding.robot.pickupCode}
        title={exhibitionBranding.robot.pickupLabel}
        width={0.28}
        height={0.092}
        position={[0, 0.24, 0.19]}
        compact
      />
    </group>
  );
}
