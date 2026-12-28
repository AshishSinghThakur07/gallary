import { useEffect } from 'react';
import type { IllustrationId } from '../types/illustration.types';
import type { AnnotationDomRefs } from './annotation.types';
import { ILLUSTRATION_ANNOTATIONS } from './annotationConfig';

export interface AnnotationOverlayProps {
  illustrationId: IllustrationId;
  enabled: boolean;
  refsMapRef: { current: Record<string, AnnotationDomRefs> };
}

/**
 * Crisp pointer-transparent SVG leader-line + DOM text annotation overlay.
 * Updated imperatively every frame by `<AnnotationProjector>` inside `<Canvas>`
 * with zero per-frame React re-renders and razor-sharp browser font antialiasing.
 */
export function AnnotationOverlay({
  illustrationId,
  enabled,
  refsMapRef,
}: AnnotationOverlayProps) {
  const specs = ILLUSTRATION_ANNOTATIONS[illustrationId];

  useEffect(() => {
    const map = refsMapRef.current;
    return () => {
      specs.forEach((s) => {
        delete map[s.id];
      });
    };
  }, [specs, refsMapRef]);

  const ensureEntry = (id: string): AnnotationDomRefs => {
    if (!refsMapRef.current[id]) {
      refsMapRef.current[id] = {
        anchorGroup: null,
        outerRing: null,
        dot: null,
        leaderLine: null,
        labelBox: null,
        titleEl: null,
        descEl: null,
      };
    }
    return refsMapRef.current[id];
  };

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[12] overflow-hidden select-none"
    >
      {/* Crisp 1px SVG layer for anchor dots, outer rings, and single-elbow leader lines */}
      <svg className="absolute inset-0 w-full h-full overflow-visible">
        {specs.map((spec) => (
          <g key={`svg-${spec.id}`}>
            <polyline
              ref={(el) => {
                ensureEntry(spec.id).leaderLine = el;
              }}
              fill="none"
              stroke="rgba(232, 237, 244, 0.78)"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0 }}
            />
            <g
              ref={(el) => {
                ensureEntry(spec.id).anchorGroup = el;
              }}
              style={{ opacity: 0 }}
            >
              <circle
                ref={(el) => {
                  ensureEntry(spec.id).outerRing = el;
                }}
                r="6.2"
                fill="rgba(255, 133, 0, 0.16)"
                stroke="rgba(247, 244, 236, 0.78)"
                strokeWidth="1"
              />
              <circle
                ref={(el) => {
                  ensureEntry(spec.id).dot = el;
                }}
                r="3"
                fill="#FF8500"
              />
            </g>
          </g>
        ))}
      </svg>

      {/* Sharp DOM labels with restrained backing pill for high contrast */}
      {specs.map((spec) => (
        <div
          key={`lbl-${spec.id}`}
          ref={(el) => {
            ensureEntry(spec.id).labelBox = el;
          }}
          className="absolute top-0 left-0 flex flex-col gap-0.5 will-change-transform"
          style={{ opacity: 0 }}
        >
          <span
            ref={(el) => {
              ensureEntry(spec.id).titleEl = el;
            }}
            className="inline-block font-sans font-semibold text-[0.75rem] sm:text-[0.8125rem] leading-[1.2] tracking-[0.02em] text-[#E8EDF4]"
            style={{ textShadow: '0 1px 6px rgba(10, 16, 28, 0.92)' }}
          >
            {spec.title}
          </span>
          {spec.description && (
            <span
              ref={(el) => {
                ensureEntry(spec.id).descEl = el;
              }}
              className="hidden sm:inline-block font-sans font-normal text-[0.6875rem] leading-[1.25] text-[#CBD5E1]/90"
              style={{ textShadow: '0 1px 6px rgba(10, 16, 28, 0.92)' }}
            >
              {spec.description}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
