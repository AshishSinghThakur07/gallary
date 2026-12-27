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
