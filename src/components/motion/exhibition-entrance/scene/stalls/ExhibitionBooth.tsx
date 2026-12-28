import { useEffect, useRef } from 'react';
import type * as THREE from 'three';
import { ExhibitCounterLabel } from '../../branding/ExhibitCounterLabel';
import {
  exhibitionBranding,
  type StallBrandingSpec,
} from '../../branding/ExhibitionBranding';
import { StallBackwallGraphics } from '../../branding/StallBackwallGraphics';
import { StallHeaderSign } from '../../branding/StallHeaderSign';
import { STALL_QUALITY_DETAILS, STALL_VARIANTS } from '../../config/stallConfig';
import type { BoothAssemblyRefs } from '../../animation/stallAssemblyTimeline';
import type { RenderingQualityTier } from '../../types/entrance.types';
import type { BoothConfig } from '../../types/scene.types';
import { resolveBoothStructuralSpec } from '../../utils/stallGeometry';

export interface SharedStallMaterials {
  readonly pillarMat: THREE.MeshStandardMaterial;
  readonly wallMat: THREE.MeshStandardMaterial;
  readonly beamMat: THREE.MeshStandardMaterial;
  readonly counterMat: THREE.MeshStandardMaterial;
  readonly pedestalMat: THREE.MeshStandardMaterial;
  readonly displayPanelMat: THREE.MeshStandardMaterial;
  readonly orangeAccentMat: THREE.MeshStandardMaterial;
  readonly redAccentMat: THREE.MeshStandardMaterial;
}

export interface ExhibitionBoothProps {
  booth: BoothConfig;
  tier: RenderingQualityTier;
  materials: SharedStallMaterials;
  onRefsReady?: (refs: BoothAssemblyRefs) => void;
}

/**
 * Reusable procedural exhibition booth supporting Open Technology Pavilion,
 * Engineering Display Studio, and Science Discovery Booth variants.
 * Mounted flush on its AN-05 booth foundation pad (`floorY = 0.52`).
 */
export function ExhibitionBooth({
  booth,
  tier,
  materials,
  onRefsReady,
}: ExhibitionBoothProps) {
  const detail = STALL_QUALITY_DETAILS[tier];
  const spec = resolveBoothStructuralSpec(booth);
  const variant = STALL_VARIANTS[spec.variantId];

  const pillarsRef = useRef<THREE.Group>(null);
  const wallsRef = useRef<THREE.Group>(null);
  const frameRef = useRef<THREE.Group>(null);
  const canopyRef = useRef<THREE.Group>(null);
  const furnitureRef = useRef<THREE.Group>(null);
  const accentsRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onRefsReady?.({
      pillarsGroup: pillarsRef.current,
      wallsGroup: wallsRef.current,
      frameGroup: frameRef.current,
      canopyGroup: canopyRef.current,
      furnitureGroup: furnitureRef.current,
      accentsGroup: accentsRef.current,
    });
  }, [onRefsReady]);

  const [bx, , bz] = booth.position;
  const h = spec.height;
  const p = variant.pillarSize;
  const wt = variant.wallThickness;
  const bt = variant.beamThickness;
  // The robot enters booth D from the aisle. Keep its work envelope clear
  // by mounting the inner sign and crossbeam just ahead of the back wall.
  const assemblyBay = booth.id === 'booth-d';
  const headerZ = assemblyBay ? spec.rearLocalZ + 0.18 : spec.frontLocalZ;
  const spanX = spec.rightLocalX - spec.leftLocalX;
  const spanZ = spec.frontLocalZ - spec.rearLocalZ;
  const accentMat =
    booth.accentColorToken === 'red'
      ? materials.redAccentMat
      : materials.orangeAccentMat;

  // Front row booths keep lower backwall profile so rear row stays readable from [+X,+Y,+Z]
  const wallHeight = booth.row === 'rear' ? h - bt : h * 0.62;
  const pillarPositions: Array<[number, number]> = [
    [spec.leftLocalX, spec.rearLocalZ],
    [spec.rightLocalX, spec.rearLocalZ],
    [spec.leftLocalX, spec.frontLocalZ],
    [spec.rightLocalX, spec.frontLocalZ],
  ];

  const [pw, ph, pd] = variant.pedestalSize;
  const [cw, ch, cd] = variant.counterSize;
  const brandSpec: StallBrandingSpec = exhibitionBranding.stalls[booth.id];

  return (
    <group
      name={`ExhibitionBooth-${booth.code}`}
      position={[bx, spec.floorY, bz]}
      rotation={[0, booth.rotationY, 0]}
    >
      {/* 1. STRUCTURAL PILLARS (scale anchored cleanly at base y = 0) */}
      <group ref={pillarsRef} name={`BoothPillars-${booth.code}`}>
        {pillarPositions.map(([px, pz], idx) => (
          <mesh
            key={idx}
            position={[px, h / 2, pz]}
            material={materials.pillarMat}
            castShadow={detail.castShadows}
            receiveShadow={detail.receiveShadows}
          >
            <boxGeometry args={[p, h, p]} />
          </mesh>
        ))}
      </group>

      {/* 2. PARTITION WALLS & EMPTY ARCHITECTURAL DISPLAY PANEL */}
      <group ref={wallsRef} name={`BoothWalls-${booth.code}`}>
        <mesh
          name={`RearWall-${booth.code}`}
          position={[0, wallHeight / 2, spec.rearLocalZ]}
          material={materials.wallMat}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[spanX, wallHeight, wt]} />
        </mesh>

        {/* Partial left-side fin only — keeps right (+X) isometric sightline open */}
        {detail.showSideFins && variant.hasSideFin && (
          <mesh
            name={`SideFin-${booth.code}`}
            position={[spec.leftLocalX, (h * 0.76) / 2, spec.rearLocalZ + spanZ * 0.3]}
            material={materials.wallMat}
            castShadow={detail.castShadows}
            receiveShadow={detail.receiveShadows}
          >
            <boxGeometry args={[wt, h * 0.76, spanZ * 0.56]} />
          </mesh>
        )}

        {/* Printed exhibition vinyl backwall graphic (category + technical schematic) */}
        <StallBackwallGraphics
          boothId={booth.id}
          row={booth.row}
          spanX={spanX}
          wallHeight={wallHeight}
          rearWallFrontZ={spec.rearLocalZ + wt / 2}
        />
      </group>

      {/* 3. OVERHEAD ARCHITECTURAL FRAME */}
      {variant.hasOverheadFrame && (
        <group ref={frameRef} name={`BoothFrame-${booth.code}`}>
          {/* Rear & Front horizontal beams */}
          <mesh
            position={[0, h - bt / 2, spec.rearLocalZ]}
            material={materials.beamMat}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[spanX + p, bt, bt]} />
          </mesh>
          <mesh
            position={[0, h - bt / 2, headerZ]}
            material={materials.beamMat}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[spanX + p, bt, bt]} />
          </mesh>
          {/* Left & Right connecting tie beams */}
          <mesh
            position={[spec.leftLocalX, h - bt / 2, 0]}
            material={materials.beamMat}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[bt, bt, spanZ]} />
          </mesh>
          <mesh
            position={[spec.rightLocalX, h - bt / 2, 0]}
            material={materials.beamMat}
            castShadow={detail.castShadows}
          >
            <boxGeometry args={[bt, bt, spanZ]} />
          </mesh>

          {/* Physical stall department header sign (plus outward twin on front row) */}
          <StallHeaderSign
            boothId={booth.id}
            row={booth.row}
            spanX={spanX}
            frameY={h}
            frontZ={headerZ}
            rearZ={spec.rearLocalZ}
            tier={tier}
          />
        </group>
      )}

      {/* 4. PARTIAL OPEN-FRAME CANOPY SLATS (selected discovery booths only) */}
      {detail.showCanopySlats && variant.hasCanopy && !assemblyBay && (
        <group ref={canopyRef} name={`BoothCanopy-${booth.code}`}>
          {Array.from({ length: variant.canopySlatCount }, (_, sIdx) => {
            const t =
              variant.canopySlatCount === 1
                ? 0.5
                : sIdx / (variant.canopySlatCount - 1);
            const z = spec.rearLocalZ + 0.16 + t * (spanZ * 0.52);
            return (
              <mesh
                key={sIdx}
                position={[0, h + 0.025, z]}
                material={materials.wallMat}
                castShadow={detail.castShadows}
              >
                <boxGeometry args={[spanX - 0.06, 0.032, 0.11]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 5. DISPLAY COUNTER & EXHIBIT PEDESTAL (mounts AN-07 scientific models) */}
      <group ref={furnitureRef} name={`BoothFurniture-${booth.code}`}>
        <mesh
          name={`ExhibitPedestal-${booth.code}`}
          position={spec.pedestalLocalPos}
          material={materials.pedestalMat}
          castShadow={detail.castShadows}
          receiveShadow={detail.receiveShadows}
        >
          <boxGeometry args={[pw, ph, pd]} />
        </mesh>

        {/* Pedestal identification plate facing central aisle (e.g. D01 / MICROPROCESSOR ASSEMBLY) */}
        <ExhibitCounterLabel
          name={`PedestalLabel-${booth.code}`}
          cacheKey={`pedestal-label-${booth.id}`}
          stallId={brandSpec.stallId}
          title={brandSpec.exhibitPlateTitle}
          width={Math.min(0.68, pw * 0.8)}
          height={Math.min(0.145, ph * 0.34)}
          position={[
            spec.pedestalLocalPos[0],
            ph * 0.44,
            spec.pedestalLocalPos[2] + pd / 2 + 0.01,
          ]}
        />

        {detail.showCounters && variant.hasCounter && (
          <group name={`DisplayCounter-${booth.code}`} position={spec.counterLocalPos}>
            <mesh
              material={materials.counterMat}
              castShadow={detail.castShadows}
              receiveShadow={detail.receiveShadows}
            >
              <boxGeometry args={[cw, ch, cd]} />
            </mesh>
            <mesh
              position={[0, ch / 2 + 0.015, 0]}
              material={materials.beamMat}
            >
              <boxGeometry args={[cw + 0.02, 0.03, cd + 0.02]} />
            </mesh>
            {brandSpec.counterPlateTitle && (
              <ExhibitCounterLabel
                name={`CounterLabel-${booth.code}`}
                cacheKey={`counter-label-${booth.id}`}
                stallId={brandSpec.stallId}
                title={brandSpec.counterPlateTitle}
                width={cw * 0.72}
                height={0.14}
                position={[0, ch * 0.06, cd / 2 + 0.01]}
              />
            )}
          </group>
        )}
      </group>

      {/* 6. RESTRAINED ARCHITECTURAL ACCENT TRIMS */}
      {detail.showAccents && (
        <group ref={accentsRef} name={`BoothAccents-${booth.code}`}>
          {/* Thin front fascia beam accent */}
          <mesh
            position={[0, h - bt * 0.48, headerZ + bt / 2 + 0.008]}
            material={accentMat}
          >
            <boxGeometry args={[spanX * 0.42, 0.028, 0.018]} />
          </mesh>
          {/* Thin pedestal reveal strip facing the aisle */}
          <mesh
            position={[
              spec.pedestalLocalPos[0],
              ph - 0.06,
              spec.pedestalLocalPos[2] + pd / 2 + 0.008,
            ]}
            material={accentMat}
          >
            <boxGeometry args={[pw * 0.65, 0.024, 0.016]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
