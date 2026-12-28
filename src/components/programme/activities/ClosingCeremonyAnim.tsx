import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 02 · Activity 04 — Closing Ceremony (Deep Navy surface).
 * Configurable celebration: stage assembles -> spotlights sweep ->
 * minimalist emblem/trophy rises -> restrained confetti settles -> RRGI EXHIBITION 2026 resolves.
 * Does not claim confirmed awards or prizes.
 */
export const ClosingCeremonyAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function ClosingCeremonyAnim({ reducedMotion }, ref) {
  const stageRef = useRef<SVGGElement>(null);
  const beamsRef = useRef<SVGGElement>(null);
  const trophyRef = useRef<SVGGElement>(null);
  const confettiRef = useRef<(SVGRectElement | null)[]>([]);
  const brandRef = useRef<SVGTextElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const specks = useMemo(
    () => [
      { x: 42, y: 26, r: 24, c: '#FF8500' },
      { x: 68, y: 18, r: -18, c: '#F7F4EC' },
      { x: 96, y: 30, r: 42, c: '#E8B84B' },
      { x: 152, y: 24, r: -30, c: '#FF8500' },
      { x: 178, y: 18, r: 15, c: '#F7F4EC' },
      { x: 204, y: 30, r: -40, c: '#E8B84B' },
    ],
    [],
  );

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const stage = Math.min(1, c / 0.28);
    const lights = Math.max(0, Math.min(1, (c - 0.18) / 0.3));
    const rise = Math.max(0, Math.min(1, (c - 0.35) / 0.36));
    const burst = Math.max(0, Math.min(1, (c - 0.56) / 0.34));
    const title = Math.max(0, Math.min(1, (c - 0.72) / 0.28));

    if (stageRef.current) {
      stageRef.current.setAttribute(
        'transform',
        `translate(0 ${((1 - stage) * 14).toFixed(1)})`,
      );
      stageRef.current.setAttribute('opacity', String((0.2 + stage * 0.8).toFixed(3)));
    }
    if (beamsRef.current) {
      beamsRef.current.setAttribute('opacity', String((lights * 0.42).toFixed(3)));
    }
    if (trophyRef.current) {
      trophyRef.current.setAttribute(
        'transform',
        `translate(124 ${(62 + (1 - rise) * 16).toFixed(1)})`,
      );
      trophyRef.current.setAttribute('opacity', String((0.15 + rise * 0.85).toFixed(3)));
    }
    confettiRef.current.forEach((el, i) => {
      if (!el) return;
      const sp = specks[i];
      const y = sp.y + burst * (16 + (i % 3) * 6);
      el.setAttribute('y', y.toFixed(1));
      el.setAttribute('opacity', String((burst > 0.05 ? 0.85 : 0).toFixed(2)));
    });
    if (brandRef.current) {
      brandRef.current.setAttribute('opacity', String((0.15 + title * 0.85).toFixed(3)));
    }
  };

  useEffect(() => {
    apply(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.2, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.3, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Spotlights */}
      <g ref={beamsRef} opacity="0.42">
        <polygon points="56,4 124,78 96,78" fill="rgba(255,133,0,0.34)" />
        <polygon points="192,4 124,78 152,78" fill="rgba(247,244,236,0.28)" />
      </g>

      {/* Restrained confetti specks */}
      {specks.map((sp, i) => (
        <rect
          key={i}
          ref={(el) => { confettiRef.current[i] = el; }}
          x={sp.x}
          y={sp.y + 16}
          width="4"
          height="2.2"
          fill={sp.c}
          transform={`rotate(${sp.r} ${sp.x} ${sp.y + 16})`}
          opacity="0.85"
        />
      ))}

      {/* Stage platform + podium */}
      <g ref={stageRef}>
        <polygon points="48,74 200,74 218,86 30,86" fill="#1C2E54" stroke="rgba(247,244,236,0.28)" strokeWidth="0.9" />
        <rect x="30" y="86" width="188" height="4" fill="#0B1325" />
        <rect x="112" y="64" width="24" height="12" fill="#283F6F" stroke="rgba(247,244,236,0.35)" strokeWidth="0.8" />
        <rect x="110" y="62" width="28" height="3" fill="#FF8500" />
      </g>

      {/* Original minimalist trophy silhouette */}
      <g ref={trophyRef} transform="translate(124 62)">
        <rect x="-7" y="-2" width="14" height="3" fill="#B5892E" />
        <rect x="-2" y="-12" width="4" height="10" fill="#E8B84B" />
        <path d="M-11 -30 H11 L8 -13 H-8 Z" fill="#E8B84B" stroke="#FFF2C6" strokeWidth="0.9" />
        <path d="M-11 -27 C-17 -27 -17 -19 -10 -18" fill="none" stroke="#E8B84B" strokeWidth="1.5" />
        <path d="M11 -27 C17 -27 17 -19 10 -18" fill="none" stroke="#E8B84B" strokeWidth="1.5" />
      </g>

      {/* Exhibition identity */}
      <text
        ref={brandRef}
        x="124"
        y="18"
        fontSize="7"
        fontFamily="monospace"
        fontWeight="700"
        fill="#F7F4EC"
        textAnchor="middle"
        letterSpacing="1.6"
        opacity="1"
      >
        RRGI EXHIBITION 2026
      </text>

      <text x="16" y="100" fontSize="6.1" fontFamily="monospace" fontWeight="600" fill="rgba(247,244,236,0.68)" letterSpacing="0.6">
        STAGE → SPOTLIGHTS → CLOSING REFLECTIONS
      </text>
    </svg>
  );
});
