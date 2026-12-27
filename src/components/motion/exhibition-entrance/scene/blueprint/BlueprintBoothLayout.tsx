import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BLUEPRINT_CONFIG, BLUEPRINT_QUALITY_DETAILS } from '../../config/blueprintConfig';
import { ENTRANCE_COLOR_TOKENS } from '../../config/materialTokens';
import { BOOTH_CONFIGS } from '../../config/sceneConfig';
import type { RenderingQualityTier } from '../../types/entrance.types';
import { buildBoothLineGeometry } from '../../utils/blueprintGeometry';

export interface BlueprintBoothLayoutProps {
  tier: RenderingQualityTier;
  onTargetsReady?: (targets: {
    outerGeos: THREE.BufferGeometry[];
    innerGeos: THREE.BufferGeometry[];
    outerMat: THREE.LineBasicMaterial;
    innerMat: THREE.LineBasicMaterial;
  }) => void;
}

/**
 * Generates booth blueprint footprints directly from AN-02 BOOTH_CONFIGS
 * so the drafting layout aligns identically with AN-06 stall construction.
 */
export function BlueprintBoothLayout({
  tier,
  onTargetsReady,
}: BlueprintBoothLayoutProps) {
  const showInner = BLUEPRINT_QUALITY_DETAILS[tier].showBoothInnerInsets;

  const { outerLines, innerLines, outerGeos, innerGeos, outerMat, innerMat } =
    useMemo(() => {
      const oMat = new THREE.LineBasicMaterial({
        color: ENTRANCE_COLOR_TOKENS.blueprintLines,
        transparent: true,
        opacity: BLUEPRINT_CONFIG.opacity.boothActive,
        depthWrite: false,
      });
      const iMat = new THREE.LineBasicMaterial({
        color: ENTRANCE_COLOR_TOKENS.blueprintLines,
        transparent: true,
        opacity: BLUEPRINT_CONFIG.opacity.boothActive * 0.58,
        depthWrite: false,
      });

      const oGeos: THREE.BufferGeometry[] = [];
      const iGeos: THREE.BufferGeometry[] = [];
      const oObjs: THREE.Line[] = [];
      const iObjs: THREE.Line[] = [];

      BOOTH_CONFIGS.forEach((booth) => {
        const outer = buildBoothLineGeometry(booth, 0);
        oGeos.push(outer);
        oObjs.push(new THREE.Line(outer, oMat));

        if (showInner) {
          const inner = buildBoothLineGeometry(booth, BLUEPRINT_CONFIG.boothInnerInset);
          iGeos.push(inner);
          iObjs.push(new THREE.Line(inner, iMat));
        }
      });

      return {
        outerLines: oObjs,
        innerLines: iObjs,
        outerGeos: oGeos,
        innerGeos: iGeos,
        outerMat: oMat,
        innerMat: iMat,
      };
    }, [showInner]);

  useEffect(() => {
    onTargetsReady?.({ outerGeos, innerGeos, outerMat, innerMat });
  }, [outerGeos, innerGeos, outerMat, innerMat, onTargetsReady]);

  useEffect(() => {
    return () => {
      outerGeos.forEach((g) => g.dispose());
      innerGeos.forEach((g) => g.dispose());
      outerMat.dispose();
      innerMat.dispose();
    };
  }, [outerGeos, innerGeos, outerMat, innerMat]);

  return (
    <group name="BlueprintBoothLayout">
      {outerLines.map((line, idx) => (
        <primitive key={`booth-out-${idx}`} object={line} />
      ))}
      {showInner &&
        innerLines.map((line, idx) => (
          <primitive key={`booth-in-${idx}`} object={line} />
        ))}
    </group>
  );
}
