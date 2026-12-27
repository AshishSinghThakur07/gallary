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

      {/* Matte ivory structural backwall */}
      <mesh
        position={[0, height / 2 + 0.08, -hd + 0.06]}
        material={materials.ivoryWall}
        castShadow={profile.enableShadows}
        receiveShadow
      >
        <boxGeometry args={[width - 0.1, height - 0.04, 0.085]} />
      </mesh>

      {/* Side architectural wing fins */}
      {[-hw + 0.06, hw - 0.06].map((wx, idx) => (
        <mesh
          key={`fin-${idx}`}
          position={[wx, height * 0.5 + 0.08, -hd + 0.36]}
          material={materials.navyFrame}
          receiveShadow
        >
          <boxGeometry args={[0.045, height - 0.04, 0.56]} />
        </mesh>
      ))}

      {/* Overhead perimeter tie beams */}
      <mesh position={[0, height + 0.08, -hd + 0.06]} material={materials.navyFrame} castShadow={profile.enableShadows}>
        <boxGeometry args={[width, 0.085, 0.095]} />
      </mesh>
      <mesh position={[0, height + 0.08, hd - 0.06]} material={materials.navyFrame} castShadow={profile.enableShadows}>
        <boxGeometry args={[width, 0.085, 0.095]} />
      </mesh>
      <mesh position={[-hw + 0.06, height + 0.08, 0]} material={materials.navyFrame}>
        <boxGeometry args={[0.095, 0.085, depth]} />
      </mesh>
      <mesh position={[hw - 0.06, height + 0.08, 0]} material={materials.navyFrame}>
        <boxGeometry args={[0.095, 0.085, depth]} />
      </mesh>

      {/* Restrained overhead architectural canopy slats (rear & lateral bays) */}
      {height >= 2.0 &&
        [-0.96, -0.48, 0, 0.48, 0.96].map((sx, idx) => (
          <mesh
            key={`slat-${idx}`}
            position={[sx, height + 0.08, -0.18]}
            material={materials.charcoal}
          >
            <boxGeometry args={[0.04, 0.04, depth * 0.62]} />
          </mesh>
        ))}

      {/* Primary central display counter / pedestal */}
      {counterGeo ? (
        <mesh
          geometry={counterGeo}
          position={[0, counterHeight / 2 + 0.08, 0.08]}
          material={materials.counterLaminate}
          castShadow={profile.enableShadows}
          receiveShadow
        />
      ) : (
        <mesh
          position={[0, counterHeight / 2 + 0.08, 0.08]}
          material={materials.counterLaminate}
          receiveShadow
        >
          <boxGeometry args={[counterWidth, counterHeight, counterDepth]} />
        </mesh>
      )}
      {/* Brushed aluminum countertop inset lip */}
      <mesh
        position={[0, counterHeight + 0.085, 0.08]}
        material={materials.brushedAluminium}
      >
        <boxGeometry args={[counterWidth + 0.02, 0.018, counterDepth + 0.02]} />
      </mesh>

      {/* Physical signage suite */}
      <StallSignage
        theme={theme}
        profile={profile}
        materials={materials}
        isActive={isActive}
      />

      {/* Named empty anchors for Phase 02 demonstration attachments */}
      {theme.modelAnchors.map((anchor) => (
        <group
          key={anchor.id}
          name={`anchor:${anchor.id}`}
          position={[anchor.localPosition[0], anchor.localPosition[1], anchor.localPosition[2]]}
        />
      ))}

      {/* Architectural model placeholders / silhouettes (Phase 01 foundation) */}
      <group name={`ExhibitBay-${theme.code}`}>{children}</group>
    </group>
  );
}
