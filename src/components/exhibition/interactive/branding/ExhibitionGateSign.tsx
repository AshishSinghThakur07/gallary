import { useEffect, useMemo } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../config/exhibitionSceneConfig';
import type { ExhibitionQualityProfile } from '../config/exhibitionQualityConfig';
import type { ExhibitionMaterialLibrary } from '../environment/exhibitionMaterials';
import {
  createCanvasTexture,
  drawGateFasciaPlate,
  drawGateRearFace,
  drawGateWordmarkColor,
  drawGateWordmarkShadow,
  drawPillarPlate,
} from './signageCanvas';

export interface ExhibitionGateSignProps {
  profile: ExhibitionQualityProfile;
  materials: ExhibitionMaterialLibrary;
}

/**
 * Physical Main Entrance Gate for the interactive seven-stall exhibition hall.
 * Matches the refined V3 preloader's exact `RRGI EXHIBITION 2026` typography,
 * institutional mark from `public/favicon.svg`, beveled anodized framing,
 * mirror-safe rear signage, and vertical pillar plates (`RRGI` / `2026`).
 */
export function ExhibitionGateSign({ profile, materials }: ExhibitionGateSignProps) {
  const { entranceGate } = EXHIBITION_SCENE_CONFIG;
  const { spanWidth, columnWidth, columnDepth, clearanceHeight, fasciaHeight, fasciaDepth } =
    entranceGate;
  const totalWidth = spanWidth + columnWidth * 2;
  const colX = spanWidth / 2 + columnWidth / 2;
  const fasciaY = clearanceHeight + fasciaHeight / 2;
  const frontZ = fasciaDepth / 2 + 0.002;
  const rearZ = -fasciaDepth / 2 - 0.002;

  const textures = useMemo(() => {
    const aniso = profile.anisotropy;
    return {
      base: createCanvasTexture(2048, 256, drawGateFasciaPlate, aniso),
      color: createCanvasTexture(2560, 320, drawGateWordmarkColor, aniso),
      shadow: createCanvasTexture(2048, 256, drawGateWordmarkShadow, Math.min(8, aniso)),
      rear: createCanvasTexture(1536, 192, drawGateRearFace, Math.min(8, aniso)),
      leftPillar: createCanvasTexture(
        160,
        1024,
        (ctx, w, h) => drawPillarPlate(ctx, w, h, 'RRGI', false),
        aniso,
      ),
      rightPillar: createCanvasTexture(
        160,
        1024,
        (ctx, w, h) => drawPillarPlate(ctx, w, h, '2026', true),
        aniso,
      ),
    };
  }, [profile.anisotropy]);

  const bezelGeo = useMemo(
    () =>
      profile.useBevels
        ? new RoundedBoxGeometry(
            totalWidth + 0.08,
            fasciaHeight + 0.06,
            fasciaDepth - 0.02,
            2,
            0.016,
          )
        : null,
    [profile.useBevels, totalWidth, fasciaHeight, fasciaDepth],
  );

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);
