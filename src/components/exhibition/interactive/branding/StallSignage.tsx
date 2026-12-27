import { useEffect, useMemo } from 'react';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import type { ExhibitionTheme } from '../types/exhibition.types';
import {
  createCanvasTexture,
  drawCounterPlate,
  drawFloorZoneCode,
  drawStallBackwall,
  drawStallFascia,
} from './signageCanvas';

export interface StallSignageProps {
  theme: ExhibitionTheme;
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
  isActive: boolean;
}

/**
 * Physical world-space signage suite attached directly to each ExhibitionStall:
 *   - Branded overhead header fascia (`ZONE XX` + exact discipline name)
 *   - Rear wall architectural panel graphic
 *   - Display counter front plate
 *   - Flush floor zone marker outside the counter edge
 */
export function StallSignage({
  theme,
  profile,
  materials,
  isActive,
}: StallSignageProps) {
  const { width, depth, height, counterWidth, counterHeight, counterDepth } =
    theme.dimensions;
  const hd = depth / 2;
  const fasciaHeight = theme.signage.fasciaLines.length > 1 ? 0.42 : 0.34;
  const fasciaWidth = width - 0.14;

  const textures = useMemo(() => {
    const aniso = profile.anisotropy;
    return {
      fascia: createCanvasTexture(
        1536,
        theme.signage.fasciaLines.length > 1 ? 256 : 192,
        (ctx, w, h) => drawStallFascia(ctx, w, h, theme.signage, theme.accentColor),
        aniso,
      ),
      backwall: createCanvasTexture(
        1024,
        640,
        (ctx, w, h) => drawStallBackwall(ctx, w, h, theme.signage, theme.accentColor),
        Math.min(8, aniso),
      ),
      counter: createCanvasTexture(
        768,
        192,
        (ctx, w, h) =>
          drawCounterPlate(ctx, w, h, theme.signage.counterLabel, theme.accentColor),
        Math.min(8, aniso),
      ),
      floor: createCanvasTexture(
        256,
        256,
        (ctx, w, h) => drawFloorZoneCode(ctx, w, h, theme.code, theme.accentColor),
        4,
      ),
    };
  }, [theme.signage, theme.accentColor, theme.code, profile.anisotropy]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

