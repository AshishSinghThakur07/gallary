import { BOOTH_CONFIGS } from '../config/sceneConfig';
import {
  BOOTH_VARIANT_MAP,
  STALL_CONFIG,
  STALL_VARIANTS,
  type BoothVariantId,
} from '../config/stallConfig';
import { PLATFORM_ATTACHMENTS } from './platformGeometry';
import type { BoothConfig, Vec3 } from '../types/scene.types';

export interface BoothStructuralSpec {
  readonly booth: BoothConfig;
  readonly variantId: BoothVariantId;
  readonly height: number;
  readonly floorY: number;
  readonly rearLocalZ: number;
  readonly frontLocalZ: number;
  readonly leftLocalX: number;
  readonly rightLocalX: number;
  readonly pedestalLocalPos: Vec3;
  readonly counterLocalPos: Vec3;
}

export interface ExhibitAttachmentPoint {
  readonly boothId: BoothConfig['id'];
  readonly zoneSlug: BoothConfig['zoneSlug'];
  readonly variantId: BoothVariantId;
  /** World-space exact center of the pedestal top surface where AN-07 models sit. */
  readonly mainExhibitWorldPos: Vec3;
  readonly surfaceY: number;
  readonly rotationY: number;
  readonly maxObjectSize: readonly [width: number, height: number, depth: number];
  readonly displayPanelWorldPos: Vec3;
}

/**
 * Resolves exact local structural coordinates for a single booth anchored
 * flush on its AN-05 foundation pad (`floorY = 0.52`).
 */
export function resolveBoothStructuralSpec(booth: BoothConfig): BoothStructuralSpec {
  const variantId = BOOTH_VARIANT_MAP[booth.id];
  const variant = STALL_VARIANTS[variantId];
  const attachment = PLATFORM_ATTACHMENTS.booths[booth.id];
  const [bw, bd] = booth.footprint;
  const hw = bw / 2;
  const hd = bd / 2;
  const inset = variant.pillarSize / 2 + 0.04;
  const height = STALL_CONFIG.heightByRow[booth.row];

  const [pw, ph, pd] = variant.pedestalSize;
  const pedestalX = variant.hasCounter ? -bw * 0.16 : 0;
  const pedestalZ = 0.12;

  const counterX = bw * 0.24;
  const counterZ = -0.18;

  // Keep variable referenced for clear bounding contract
  void pw;
  void pd;

  return {
    booth,
    variantId,
    height,
    floorY: attachment.floorY,
    rearLocalZ: -hd + inset,
    frontLocalZ: hd - inset,
    leftLocalX: -hw + inset,
    rightLocalX: hw - inset,
    pedestalLocalPos: [pedestalX, ph / 2, pedestalZ],
    counterLocalPos: [counterX, variant.counterSize[1] / 2, counterZ],
  };
}

/**
 * Precomputed typed attachment registry consumed by AN-07 scientific exhibits
 * so every model rests flush on its pedestal with zero manual offsets.
 */
export function computeExhibitAttachments(): Readonly<
  Record<BoothConfig['id'], ExhibitAttachmentPoint>
> {
  const map = {} as Record<BoothConfig['id'], ExhibitAttachmentPoint>;

  BOOTH_CONFIGS.forEach((booth) => {
    const spec = resolveBoothStructuralSpec(booth);
    const variant = STALL_VARIANTS[spec.variantId];
    const [bx, , bz] = booth.position;
    const [px, , pz] = spec.pedestalLocalPos;
    const cos = Math.cos(booth.rotationY);
    const sin = Math.sin(booth.rotationY);

    const worldX = bx + px * cos + pz * sin;
    const worldZ = bz - px * sin + pz * cos;
    const surfaceY = spec.floorY + variant.pedestalSize[1];

    const panelLocalZ = spec.rearLocalZ + variant.wallThickness;
    const panelWorldX = bx + panelLocalZ * sin;
    const panelWorldZ = bz + panelLocalZ * cos;

    map[booth.id] = {
      boothId: booth.id,
      zoneSlug: booth.zoneSlug,
      variantId: spec.variantId,
      mainExhibitWorldPos: [
        Number(worldX.toFixed(3)),
        Number(surfaceY.toFixed(3)),
        Number(worldZ.toFixed(3)),
      ],
      surfaceY: Number(surfaceY.toFixed(3)),
      rotationY: booth.rotationY,
      maxObjectSize: [
        Number((variant.pedestalSize[0] * 0.88).toFixed(2)),
        Number(Math.max(0.5, spec.height - variant.pedestalSize[1] - 0.28).toFixed(2)),
        Number((variant.pedestalSize[2] * 0.88).toFixed(2)),
      ],
      displayPanelWorldPos: [
        Number(panelWorldX.toFixed(3)),
        Number((spec.floorY + spec.height * 0.54).toFixed(3)),
        Number(panelWorldZ.toFixed(3)),
      ],
    };
  });

  return map;
}

export const EXHIBIT_ATTACHMENTS = computeExhibitAttachments();
