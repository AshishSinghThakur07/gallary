import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ENTRANCE_COLOR_TOKENS, ENTRANCE_MATERIAL_TOKENS } from '../../config/materialTokens';
import { PLATFORM_CONFIG, PLATFORM_QUALITY_DETAILS } from '../../config/platformConfig';
import { BOOTH_CONFIGS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';

export interface BoothFoundationsProps {
  tier: RenderingQualityTier;
  onPadRefs?: (groups: THREE.Group[]) => void;
}

/**
 * Layer 04b — Grounded booth foundation pads aligned 1:1 with AN-04 footprints.
 * Prepares clean structural mount surfaces for AN-06 booth walls & stalls.
 */
export function BoothFoundations({ tier, onPadRefs }: BoothFoundationsProps) {
  const detail = PLATFORM_QUALITY_DETAILS[tier];
  const { floorTop, boothPadThickness } = PLATFORM_CONFIG.elevations;
  const ivoryMat = ENTRANCE_MATERIAL_TOKENS.premiumIvory;

  const { padMat, orangeTrimMat, redTrimMat } = useMemo(() => {
    return {
      padMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.exhibitPedestal,
        roughness: ivoryMat.roughness,
        metalness: ivoryMat.metalness,
      }),
      orangeTrimMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.accentDetail,
        roughness: 0.48,
        metalness: 0.1,
      }),
      redTrimMat: new THREE.MeshStandardMaterial({
        color: ENTRANCE_COLOR_TOKENS.secondaryAccent,
        roughness: 0.52,
        metalness: 0.08,
      }),
    };
  }, [ivoryMat.roughness, ivoryMat.metalness]);

  useEffect(() => {
    return () => {
      padMat.dispose();
      orangeTrimMat.dispose();
      redTrimMat.dispose();
    };
  }, [padMat, orangeTrimMat, redTrimMat]);

  const refs: THREE.Group[] = [];
  const captureRef = (idx: number) => (node: THREE.Group | null) => {
    if (node) refs[idx] = node;
    if (refs.filter(Boolean).length === BOOTH_CONFIGS.length) {
      onPadRefs?.(refs.filter(Boolean));
    }
  };

  return (
    <group name="PlatformBoothFoundations">
      {BOOTH_CONFIGS.map((booth, idx) => {
        const [bx, , bz] = booth.position;
        const [bw, bd] = booth.footprint;
        const frontDir = booth.row === 'rear' ? 1 : -1;
        const trimMat = booth.accentColorToken === 'red' ? redTrimMat : orangeTrimMat;

        return (
          <group key={booth.id} ref={captureRef(idx)}>
            <mesh
              name={`BoothFoundation-${booth.code}`}
              position={[bx, floorTop + boothPadThickness / 2, bz]}
              material={padMat}
              castShadow={detail.castBoothShadows}
              receiveShadow={detail.receiveShadows}
            >
              <boxGeometry args={[bw, boothPadThickness, bd]} />
            </mesh>

            {/* Restrained front reveal edge strip facing the central walkway */}
            {detail.showBoothTrim && (
              <mesh
                name={`BoothTrim-${booth.code}`}
                position={[
                  bx,
                  floorTop + boothPadThickness * 0.72,
                  bz + frontDir * (bd / 2 - 0.025),
                ]}
                material={trimMat}
              >
                <boxGeometry args={[bw * 0.36, boothPadThickness * 0.58, 0.05]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
