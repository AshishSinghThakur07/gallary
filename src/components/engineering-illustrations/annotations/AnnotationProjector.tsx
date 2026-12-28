import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { IllustrationController } from '../controller/illustrationController';
import type { IllustrationId } from '../types/illustration.types';
import type { AnnotationDomRefs, ComponentAnnotationSpec } from './annotation.types';
import { ILLUSTRATION_ANNOTATIONS } from './annotationConfig';

export interface AnnotationProjectorProps {
  illustrationId: IllustrationId;
  controller: IllustrationController;
  enabled: boolean;
  refsMapRef: { current: Record<string, AnnotationDomRefs> };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/**
 * Lightweight zero-allocation R3F projector running inside the single shared
 * `<Canvas>`. Projects world-space anchors deterministically against `camera`
 * and updates imperative SVG/DOM overlay refs with:
 *   - 0–120ms orange anchor dot + translucent ivory outer ring
 *   - 120–350ms 1px single-elbow leader line draw-in
 *   - 300–500ms crisp component title fade
 *   - 400–600ms concise supporting description fade
 *   - Vertical anti-overlap spacing + viewport-safe margin clamping
 *   - Max 3 simultaneous desktop / max 2 simultaneous mobile labels
 */
export function AnnotationProjector({
  illustrationId,
  controller,
  enabled,
  refsMapRef,
}: AnnotationProjectorProps) {
  const { get, size, invalidate } = useThree();
  const tmpVec = useRef(new THREE.Vector3());
  const specsRef = useRef<readonly ComponentAnnotationSpec[]>(
    ILLUSTRATION_ANNOTATIONS[illustrationId],
  );

  useEffect(() => {
    specsRef.current = ILLUSTRATION_ANNOTATIONS[illustrationId];
  }, [illustrationId]);

  // Re-project once on demand-mode toggles, discipline switches, or viewport resize
  useEffect(() => {
    const raf = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(raf);
  }, [enabled, illustrationId, size.width, size.height, invalidate]);

  useFrame(() => {
    const specs = specsRef.current;
    const refsMap = refsMapRef.current;
    const w = size.width;
    const h = size.height;
    const isMobile = w < 640;
    const maxLabels = isMobile ? 2 : 3;
    const t = controller.clock.getTime();
    const camera = get().camera;

    interface ActiveItem {
      spec: ComponentAnnotationSpec;
      ax: number;
      ay: number;
      side: 'left' | 'right';
      targetY: number;
      dotAlpha: number;
      lineProg: number;
      textAlpha: number;
      descAlpha: number;
    }

    const candidates: ActiveItem[] = [];

    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      const dom = refsMap[spec.id];
      if (!dom) continue;

      const inWindow = enabled && t >= spec.startTime && t <= spec.endTime && (!isMobile || spec.mobileVisible);
      if (!inWindow) {
        if (dom.anchorGroup) dom.anchorGroup.style.opacity = '0';
        if (dom.leaderLine) dom.leaderLine.style.opacity = '0';
        if (dom.labelBox) dom.labelBox.style.opacity = '0';
        continue;
      }

      const age = t - spec.startTime;
      const remain = spec.endTime - t;

      // Smooth fade-out retract in final 0.28s before loop/window boundary
      const exitEnv = clamp01(remain / 0.28);
      const dotAlpha = clamp01(age / 0.12) * exitEnv;
      const lineProg = clamp01((age - 0.12) / 0.23) * exitEnv;
      const textAlpha = clamp01((age - 0.28) / 0.18) * exitEnv;
      const descAlpha = clamp01((age - 0.38) / 0.2) * exitEnv;

      const [wx, wy, wz] = spec.getAnchor(t);
      tmpVec.current.set(wx, wy, wz).project(camera);

      // Skip if clipped behind camera
      if (tmpVec.current.z > 1 || tmpVec.current.z < -1) {
        if (dom.anchorGroup) dom.anchorGroup.style.opacity = '0';
        if (dom.leaderLine) dom.leaderLine.style.opacity = '0';
        if (dom.labelBox) dom.labelBox.style.opacity = '0';
        continue;
      }

      const ax = (tmpVec.current.x * 0.5 + 0.5) * w;
      const ay = (-tmpVec.current.y * 0.5 + 0.5) * h;

      // Auto-flip side near viewport horizontal edges so text never crowds the border
      const edgePad = isMobile ? 148 : 220;
      const resolvedSide: 'left' | 'right' =
        spec.preferredSide === 'right' && ax > w - edgePad
          ? 'left'
          : spec.preferredSide === 'left' && ax < edgePad
            ? 'right'
            : spec.preferredSide;

      candidates.push({
        spec,
        ax,
        ay,
        side: resolvedSide,
        targetY: ay - 14,
        dotAlpha,
        lineProg,
        textAlpha,
        descAlpha,
      });
    }

    // Priority filter: keep at most `maxLabels` simultaneously
    candidates.sort((a, b) => a.spec.priority - b.spec.priority);
    const chosen = candidates.slice(0, maxLabels);
    const rejected = candidates.slice(maxLabels);
    rejected.forEach((r) => {
      const dom = refsMap[r.spec.id];
      if (dom?.anchorGroup) dom.anchorGroup.style.opacity = '0';
      if (dom?.leaderLine) dom.leaderLine.style.opacity = '0';
      if (dom?.labelBox) dom.labelBox.style.opacity = '0';
    });

    // Vertical anti-overlap nudging per side
    const minSpacing = isMobile ? 36 : 44;
    for (const side of ['left', 'right'] as const) {
      const group = chosen.filter((c) => c.side === side).sort((a, b) => a.targetY - b.targetY);
      let prevBottom = 64; // safely below top-left title badge
      for (let i = 0; i < group.length; i++) {
        const item = group[i];
        item.targetY = Math.max(prevBottom, Math.min(h - 38, item.targetY));
        prevBottom = item.targetY + minSpacing;
      }
    }

    // Write final coordinates & choreographed opacities directly to SVG/DOM
    const horizLen = isMobile ? 28 : 48;
    const elbowDx = isMobile ? 12 : 18;
    const labelW = isMobile ? 128 : 168;

    for (let i = 0; i < chosen.length; i++) {
      const c = chosen[i];
      const dom = refsMap[c.spec.id];
      if (!dom) continue;

      const sign = c.side === 'right' ? 1 : -1;
      const elbowX = Math.max(12, Math.min(w - 12, c.ax + sign * elbowDx));
      const elbowY = Math.max(46, Math.min(h - 18, c.targetY));
      const endX = Math.max(
        c.side === 'right' ? elbowX + 12 : 12 + labelW,
        Math.min(
          c.side === 'right' ? w - 12 - labelW : elbowX - 12,
          elbowX + sign * horizLen,
        ),
      );
      const endY = elbowY;

      if (dom.anchorGroup) {
        dom.anchorGroup.setAttribute('transform', `translate(${c.ax.toFixed(1)}, ${c.ay.toFixed(1)})`);
        dom.anchorGroup.style.opacity = c.dotAlpha.toFixed(3);
      }

      if (dom.leaderLine) {
        const pts = `${c.ax.toFixed(1)},${c.ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`;
        dom.leaderLine.setAttribute('points', pts);
        const totalLen =
          Math.hypot(elbowX - c.ax, elbowY - c.ay) + Math.hypot(endX - elbowX, endY - elbowY);
        dom.leaderLine.setAttribute('stroke-dasharray', `${totalLen.toFixed(1)}`);
        dom.leaderLine.setAttribute(
          'stroke-dashoffset',
          `${(totalLen * (1 - c.lineProg)).toFixed(1)}`,
        );
        dom.leaderLine.style.opacity = c.lineProg > 0.01 ? '0.88' : '0';
      }

      if (dom.labelBox) {
        const tx = c.side === 'right' ? endX + 8 : endX - 8 - labelW;
        const clampedTx = Math.max(8, Math.min(w - labelW - 8, tx));
        const ty = Math.max(54, Math.min(h - 36, endY - 11));
        dom.labelBox.style.transform = `translate3d(${clampedTx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
        dom.labelBox.style.textAlign = c.side === 'right' ? 'left' : 'right';
        dom.labelBox.style.width = `${labelW}px`;
        dom.labelBox.style.opacity = c.textAlpha.toFixed(3);
      }

      if (dom.descEl) {
        dom.descEl.style.opacity = (isMobile ? 0 : c.descAlpha).toFixed(3);
      }
    }
  });

  return null;
}
