import { useEffect, useMemo, type ReactNode } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import type { ExhibitionTheme } from '../types/exhibition.types';
import { StallSignage } from '../branding/StallSignage';

export interface ExhibitionStallProps {
  theme: ExhibitionTheme;
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
  isActive: boolean;
  onSelect?: (id: ExhibitionTheme['id']) => void;
  children?: ReactNode;
}

/**
 * Reusable architectural stall matching the approved preloader's industrial
 * framing: four charcoal pillars, matte ivory rear wall, overhead perimeter
 * tie beams with optional slat canopy, branded display counter, physical signage,
 * named model mounting anchors, and restrained active trim.
 */
export function ExhibitionStall({
  theme,
  profile,
  materials,
  isActive,
  onSelect,
  children,
}: ExhibitionStallProps) {
  const { width, depth, height, counterWidth, counterHeight, counterDepth } =
    theme.dimensions;
  const hw = width / 2;
  const hd = depth / 2;

  const counterGeo = useMemo(
    () =>
      profile.useBevels
        ? new RoundedBoxGeometry(counterWidth, counterHeight, counterDepth, 2, 0.016)
        : null,
    [profile.useBevels, counterWidth, counterHeight, counterDepth],
  );

  useEffect(() => {
    return () => {
      counterGeo?.dispose();
    };
  }, [counterGeo]);

  return (
    <group
      name={`InteractiveStall-${theme.code}-${theme.slug}`}
      position={[theme.transform.position[0], theme.transform.position[1], theme.transform.position[2]]}
      rotation={[theme.transform.rotation[0], theme.transform.rotation[1], theme.transform.rotation[2]]}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect(theme.id);
      }}
    >
      {/* Grounded booth plinth slab */}
      <mesh
        position={[0, 0.04, 0]}
        material={materials.ivoryPanel}
        receiveShadow
        castShadow={profile.enableShadows}
      >
        <boxGeometry args={[width + 0.16, 0.08, depth + 0.16]} />
      </mesh>

      {/* Active perimeter hairline along the front edge of the plinth */}
      <mesh position={[0, 0.082, hd + 0.072]}>
        <boxGeometry args={[isActive ? width : width * 0.42, 0.016, 0.024]} />
        <meshStandardMaterial
          color={isActive ? '#FF8500' : theme.accentColor}
          roughness={0.38}
          metalness={0.14}
        />
      </mesh>

      {/* Four industrial dark structural pillars */}
      {[
        [-hw + 0.06, -hd + 0.06],
        [hw - 0.06, -hd + 0.06],
        [-hw + 0.06, hd - 0.06],
        [hw - 0.06, hd - 0.06],
      ].map(([px, pz], idx) => (
        <mesh
          key={idx}
          position={[px, height / 2 + 0.08, pz]}
          material={materials.charcoal}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[0.095, height, 0.095]} />
        </mesh>
      ))}
