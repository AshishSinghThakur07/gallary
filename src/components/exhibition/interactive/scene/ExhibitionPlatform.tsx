import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';

export interface ExhibitionPlatformProps {
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
}

/**
 * Connected architectural exhibition plinth housing all seven engineering stalls.
 * Seats stall floor top flush at y = 0.0 with stepped foundation base, inlaid
 * industrial slate-navy T-walkway, and restrained orange entry datum trim.
 */
export function ExhibitionPlatform({ profile, materials }: ExhibitionPlatformProps) {
  const { platform, walkway } = EXHIBITION_SCENE_CONFIG;
  const deckGeo = useMemo(
    () =>
      profile.useBevels
        ? new RoundedBoxGeometry(
            platform.width,
            platform.deckThickness,
            platform.depth,
            2,
            0.032,
          )
        : null,
    [profile.useBevels, platform.width, platform.deckThickness, platform.depth],
  );

  useEffect(() => {
    return () => {
      deckGeo?.dispose();
    };
  }, [deckGeo]);

  const deckY = -platform.deckThickness / 2;
  const baseY = -platform.deckThickness - platform.baseThickness / 2;
  const mainLen = walkway.mainStartZ - walkway.mainEndZ;
  const mainCenterZ = (walkway.mainStartZ + walkway.mainEndZ) / 2;

  return (
    <group name="InteractiveExhibitionPlatform">
      {/* Main warm ivory architectural deck (floorTopY = 0) */}
      {deckGeo ? (
        <mesh
          geometry={deckGeo}
          position={[0, deckY, platform.centerZ]}
          material={materials.ivoryPanel}
          receiveShadow
          castShadow={profile.enableShadows}
        />
      ) : (
        <mesh
          position={[0, deckY, platform.centerZ]}
          material={materials.ivoryPanel}
          receiveShadow
        >
          <boxGeometry args={[platform.width, platform.deckThickness, platform.depth]} />
        </mesh>
      )}

      {/* Lower recessed navy foundation base */}
      <mesh
        position={[0, baseY, platform.centerZ]}
        material={materials.navyFrame}
        receiveShadow
        castShadow={profile.enableShadows}
      >
        <boxGeometry
          args={[
            platform.width + platform.baseMargin,
            platform.baseThickness,
            platform.depth + platform.baseMargin,
          ]}
        />
      </mesh>

      {/* Subtle architectural edge reveal strip around front perimeter */}
      <mesh position={[0, -0.04, platform.centerZ + platform.depth / 2 + 0.008]}>
        <boxGeometry args={[platform.width * 0.94, 0.03, 0.02]} />
        <meshStandardMaterial color="#FF8500" roughness={0.38} metalness={0.14} />
      </mesh>

      {/* Central axial walkway running from Main Entrance Gate to rear bay */}
      <mesh
        position={[0, walkway.elevation / 2, mainCenterZ]}
        material={materials.walkwayFloor}
        receiveShadow
      >
        <boxGeometry args={[walkway.mainWidth, walkway.elevation, mainLen]} />
      </mesh>

      {/* Transverse cross-aisle linking lateral stalls 04 & 07 */}
      <mesh
        position={[0, walkway.elevation / 2, walkway.crossZ]}
        material={materials.walkwayFloor}
        receiveShadow
      >
        <boxGeometry args={[walkway.crossWidth, walkway.elevation, walkway.crossDepth]} />
      </mesh>

      {/* Threshold brass/orange entry datum bar directly beneath the gate */}
      <mesh
        position={[0, walkway.elevation + 0.004, EXHIBITION_SCENE_CONFIG.entranceGate.position[2]]}
        material={materials.signatureOrange}
      >
        <boxGeometry args={[walkway.mainWidth, 0.008, 0.06]} />
      </mesh>

      {/* Subtle center guide line leading visitors toward Robotics (Zone 02) */}
      <mesh position={[0, walkway.elevation + 0.003, 1.8]}>
        <boxGeometry args={[0.04, 0.006, 6.4]} />
        <meshStandardMaterial color="#F0ECE2" roughness={0.85} metalness={0.04} opacity={0.32} transparent />
      </mesh>
    </group>
  );
}
