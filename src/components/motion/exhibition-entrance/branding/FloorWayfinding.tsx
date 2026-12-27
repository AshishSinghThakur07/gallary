import { useMemo } from 'react';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { BOOTH_CONFIGS, SCENE_DIMENSIONS } from '../config/sceneConfig';
import type { RenderingQualityTier } from '../types/entrance.types';
import { exhibitionBranding } from './ExhibitionBranding';
import { PhysicalSignageText } from './PhysicalSignageText';
import {
  drawFloorBoothMarker,
  drawFloorEntryVinyl,
  drawPlatformEdgePlate,
} from './signageTextures';

export interface FloorWayfindingProps {
  tier: RenderingQualityTier;
}

const CIRCULATION_DASHES_X = [-5.0, -2.5, 2.5, 5.0] as const;

/**
 * Restrained matte architectural floor vinyl markings applied strictly flush
 * atop the existing exhibition floor & walkway (zero glowing grids, zero
 * z-fighting via `polygonOffset` + `depthWrite={false}`).
 */
export function FloorWayfinding({ tier }: FloorWayfindingProps) {
  const { floorTop, walkwayThickness } = PLATFORM_CONFIG.elevations;
  const walkwayY = floorTop + walkwayThickness + 0.003;
  const hd = SCENE_DIMENSIONS.platformDepth / 2;

  const boothMarkers = useMemo(
    () =>
      BOOTH_CONFIGS.map((booth) => {
        const spec = exhibitionBranding.stalls[booth.id];
        const isRear = booth.row === 'rear';
        return {
          boothId: booth.id,
          stallId: spec.stallId,
          x: booth.position[0],
          z: isRear ? -1.22 : 1.22,
          draw: drawFloorBoothMarker(spec.stallId, isRear),
        };
      }),
    [],
  );

  return (
    <group name="FloorWayfindingVinyl">
      {/* Main entrance direction vinyl inside the walkway facing visitors (+Z), clear of E01 */}
      <PhysicalSignageText
        name="FloorEntryVinyl"
        cacheKey="floor-entry-vinyl"
        width={1.12}
        height={0.58}
        resolution={[512, 265]}
        draw={drawFloorEntryVinyl}
        position={[0, walkwayY, 0.36]}
        rotation={[-Math.PI / 2, 0, 0]}
        roughness={0.92}
        metalness={0.02}
        transparent
        depthWrite={false}
        polygonOffset
      />

      {/* Restrained central directional circulation dashes (HIGH / BALANCED) */}
      {tier !== 'LOW' &&
        CIRCULATION_DASHES_X.map((xPos, idx) => (
          <mesh
            key={`dash-${idx}`}
            position={[xPos, walkwayY, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.92, 0.04]} />
            <meshStandardMaterial
              color={exhibitionBranding.palette.orange}
              roughness={0.86}
              metalness={0.02}
              transparent
              opacity={0.55}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
              polygonOffsetUnits={-1}
            />
          </mesh>
        ))}

      {/* Subtle aisle threshold markers identifying Booths A01–F01 */}
      {boothMarkers.map((m) => (
        <PhysicalSignageText
          key={m.boothId}
          name={`FloorBoothMarker-${m.stallId}`}
          cacheKey={`floor-booth-${m.boothId}`}
          width={0.44}
          height={0.28}
          resolution={[256, 164]}
          draw={m.draw}
          position={[m.x, walkwayY, m.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          roughness={0.92}
          metalness={0.02}
          transparent
          depthWrite={false}
          polygonOffset
        />
      ))}

      {/* Subtle institutional plate centered on front edge of the main deck threshold */}
      <group
        name="PlatformFrontEdgePlate"
        position={[0, PLATFORM_CONFIG.threshold.height / 2 + 0.01, hd + PLATFORM_CONFIG.threshold.depth + 0.01]}
      >
        <mesh>
          <boxGeometry args={[2.46, 0.142, 0.016]} />
          <meshStandardMaterial
            color={exhibitionBranding.palette.charcoal}
            roughness={0.55}
            metalness={0.35}
          />
        </mesh>
        <PhysicalSignageText
          cacheKey="platform-edge-plate"
          width={2.4}
          height={0.132}
          resolution={[1536, 88]}
          draw={drawPlatformEdgePlate}
          position={[0, 0, 0.01]}
          roughness={0.68}
          metalness={0.06}
          polygonOffset
        />
      </group>
    </group>
  );
}
