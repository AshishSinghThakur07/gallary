import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { IllustrationId } from '../types/illustration.types';
import { OVERVIEW_DISCIPLINES } from './config/overviewLayout';

export interface OverviewMarkerDomRef {
  markerBtn: HTMLButtonElement | null;
  leaderLine: SVGPolylineElement | null;
  labelCard: HTMLDivElement | null;
}

export interface OverviewAnnotationsProjectorProps {
  enabled: boolean;
  hoveredDiscipline: IllustrationId | null;
  refsMapRef: { current: Record<string, OverviewMarkerDomRef> };
}

/**
 * Zero-allocation R3F projector updating crisp numbered discipline markers
 * (01–07) and hovered dot-and-line callout cards outside `<Canvas>`.
 */
export function OverviewAnnotationsProjector({
  enabled,
  hoveredDiscipline,
  refsMapRef,
}: OverviewAnnotationsProjectorProps) {
  const { get, size, invalidate } = useThree();
  const tmp = useRef(new THREE.Vector3());

  useEffect(() => {
    const raf = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(raf);
  }, [enabled, hoveredDiscipline, size.width, size.height, invalidate]);

  useFrame(() => {
    const cam = get().camera;
    const w = size.width;
    const h = size.height;
    const isMobile = w < 640;
    const refs = refsMapRef.current;

    for (let i = 0; i < OVERVIEW_DISCIPLINES.length; i++) {
      const d = OVERVIEW_DISCIPLINES[i];
      const entry = refs[d.id];
      if (!entry) continue;

      if (!enabled) {
        if (entry.markerBtn) entry.markerBtn.style.opacity = '0';
        if (entry.leaderLine) entry.leaderLine.style.opacity = '0';
        if (entry.labelCard) entry.labelCard.style.opacity = '0';
        continue;
      }

      const ox = d.markerOffsetXZ?.[0] ?? 0;
      const oz = d.markerOffsetXZ?.[1] ?? 0;
      tmp.current.set(d.anchorPos[0] + ox, d.anchorPos[1] + d.labelOffsetY, d.anchorPos[2] + oz).project(cam);
      if (tmp.current.z > 1 || tmp.current.z < -1) {
        if (entry.markerBtn) entry.markerBtn.style.opacity = '0';
        if (entry.leaderLine) entry.leaderLine.style.opacity = '0';
        if (entry.labelCard) entry.labelCard.style.opacity = '0';
        continue;
      }

      const ax = (tmp.current.x * 0.5 + 0.5) * w;
      const ay = (-tmp.current.y * 0.5 + 0.5) * h;

      if (entry.markerBtn) {
        entry.markerBtn.style.transform = `translate3d(${(ax - 11).toFixed(1)}px, ${(ay - 11).toFixed(1)}px, 0)`;
        entry.markerBtn.style.opacity = hoveredDiscipline && hoveredDiscipline !== d.id ? '0.62' : '1';
      }

      const isActive = hoveredDiscipline === d.id;
      if (!isActive) {
        if (entry.leaderLine) entry.leaderLine.style.opacity = '0';
        if (entry.labelCard) entry.labelCard.style.opacity = '0';
        continue;
      }

      const side: 'left' | 'right' =
        ax > w - (isMobile ? 160 : 210)
          ? 'left'
          : ax < (isMobile ? 160 : 210)
            ? 'right'
            : d.preferredSide;
      const sign = side === 'right' ? 1 : -1;
      const elbowX = ax + sign * 18;
      const elbowY = Math.max(52, Math.min(h - 32, ay - 22));
      const endX = elbowX + sign * (isMobile ? 22 : 34);
      const cardW = isMobile ? 142 : 186;

      if (entry.leaderLine) {
        entry.leaderLine.setAttribute(
          'points',
          `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${elbowY.toFixed(1)}`,
        );
        entry.leaderLine.style.opacity = '0.92';
      }

      if (entry.labelCard) {
        const tx = side === 'right' ? endX + 8 : endX - 8 - cardW;
        const clampedX = Math.max(8, Math.min(w - cardW - 8, tx));
        const clampedY = Math.max(52, Math.min(h - 52, elbowY - 14));
        entry.labelCard.style.width = `${cardW}px`;
        entry.labelCard.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
        entry.labelCard.style.textAlign = side === 'right' ? 'left' : 'right';
        entry.labelCard.style.opacity = '1';
      }
    }
  });

  return null;
}

export interface OverviewAnnotationsOverlayProps {
  enabled: boolean;
  hoveredDiscipline: IllustrationId | null;
  onHoverDiscipline: (id: IllustrationId | null) => void;
  onSelectDiscipline: (id: IllustrationId) => void;
  refsMapRef: { current: Record<string, OverviewMarkerDomRef> };
}

/**
 * Interactive SVG + DOM marker overlay over the IA-14 ecosystem.
 * Displays crisp numbered dots (01–07) by default; hovering/focusing reveals
 * the discipline title & descriptor with a 1px single-elbow leader line.
 */
export function OverviewAnnotationsOverlay({
  enabled,
  hoveredDiscipline,
  onHoverDiscipline,
  onSelectDiscipline,
  refsMapRef,
}: OverviewAnnotationsOverlayProps) {
  useEffect(() => {
    const map = refsMapRef.current;
    return () => {
      OVERVIEW_DISCIPLINES.forEach((d) => {
        delete map[d.id];
      });
    };
  }, [refsMapRef]);

  const ensureRef = (id: string): OverviewMarkerDomRef => {
    if (!refsMapRef.current[id]) {
      refsMapRef.current[id] = {
        markerBtn: null,
        leaderLine: null,
        labelCard: null,
      };
    }
    return refsMapRef.current[id];
  };

  if (!enabled) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[13] overflow-hidden select-none">
      {/* Crisp 1px SVG leader lines */}
      <svg className="absolute inset-0 w-full h-full overflow-visible">
        {OVERVIEW_DISCIPLINES.map((d) => (
          <polyline
            key={`ol-${d.id}`}
            ref={(el) => {
              ensureRef(d.id).leaderLine = el;
            }}
            fill="none"
            stroke="rgba(247, 244, 236, 0.85)"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0 }}
          />
        ))}
      </svg>

      {/* Interactive keyboard-accessible numbered discipline markers (01–07) */}
      {OVERVIEW_DISCIPLINES.map((d) => {
        const isHi = hoveredDiscipline === d.id;
        return (
          <div key={`om-${d.id}`}>
            <button
              type="button"
              ref={(el) => {
                ensureRef(d.id).markerBtn = el;
              }}
              onPointerEnter={() => onHoverDiscipline(d.id)}
              onPointerLeave={() => onHoverDiscipline(null)}
              onFocus={() => onHoverDiscipline(d.id)}
              onBlur={() => onHoverDiscipline(null)}
              onClick={() => onSelectDiscipline(d.id)}
              aria-label={`Inspect ${d.code} ${d.title}: ${d.roleSummary}`}
              className="pointer-events-auto absolute top-0 left-0 w-[22px] h-[22px] flex items-center justify-center rounded-full border border-[#F7F4EC]/85 bg-[#101B35]/88 text-[#F7F4EC] font-sans text-[0.5625rem] font-bold tracking-[0.02em] cursor-pointer transition-colors duration-150 hover:bg-[#FF8500] hover:text-[#101B35] hover:border-[#FF8500] focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-2 will-change-transform max-sm:after:content-[''] max-sm:after:absolute max-sm:after:-inset-[7px]"
              style={{
                opacity: 0,
                backgroundColor: isHi ? '#FF8500' : undefined,
                color: isHi ? '#101B35' : undefined,
                borderColor: isHi ? '#FF8500' : undefined,
              }}
            >
              {d.code}
            </button>

            <div
              ref={(el) => {
                ensureRef(d.id).labelCard = el;
              }}
              className="absolute top-0 left-0 flex flex-col gap-0.5 px-2.5 py-1.5 rounded-[2px] border border-[#F7F4EC]/22 bg-[#101827]/96 will-change-transform"
              style={{ opacity: 0 }}
            >
              <span className="font-sans font-semibold text-[0.75rem] leading-[1.2] text-[#F7F4EC]">
                {d.title}
              </span>
              <span className="font-sans font-normal text-[0.6875rem] leading-[1.25] text-[#CBD5E1]">
                {d.roleSummary}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
