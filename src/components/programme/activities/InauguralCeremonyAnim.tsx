import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 02 · Activity 01 — Inaugural Ceremony (Deep Navy surface).
 * Sequence: golden ceremonial scissors open -> approach red satin ribbon ->
 * blades close -> ribbon separates & curls down -> entrance doors open -> interior lights glow.
 */
export const InauguralCeremonyAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function InauguralCeremonyAnim({ reducedMotion }, ref) {
  const glowRef = useRef<SVGRectElement>(null);
  const doorLRef = useRef<SVGRectElement>(null);
  const doorRRef = useRef<SVGRectElement>(null);
  const bladeTRef = useRef<SVGLineElement>(null);
  const bladeBRef = useRef<SVGLineElement>(null);
  const scissorsRef = useRef<SVGGElement>(null);
  const ribbonLRef = useRef<SVGPathElement>(null);
  const ribbonRRef = useRef<SVGPathElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const approach = Math.min(1, c / 0.3);
    const snip = Math.max(0, Math.min(1, (c - 0.28) / 0.16));
    const fall = Math.max(0, Math.min(1, (c - 0.42) / 0.34));
    const doors = Math.max(0, Math.min(1, (c - 0.56) / 0.44));

    if (scissorsRef.current) {
      const tx = -26 + approach * 26;
      const ty = 14 - approach * 14 + doors * 18;
      scissorsRef.current.setAttribute(
        'transform',
        `translate(${(124 + tx).toFixed(1)} ${(62 + ty).toFixed(1)})`,
      );
      scissorsRef.current.setAttribute('opacity', String(Math.max(0.2, 1 - doors * 0.72).toFixed(3)));
    }
    const spread = 14 * (1 - snip);
    if (bladeTRef.current) {
      bladeTRef.current.setAttribute('transform', `rotate(${(-spread).toFixed(1)} 0 0)`);
    }
    if (bladeBRef.current) {
      bladeBRef.current.setAttribute('transform', `rotate(${spread.toFixed(1)} 0 0)`);
    }

    // Ribbon separates into curled draping fabric ends
    if (ribbonLRef.current) {
      const lx2 = 124 - fall * 24;
      const ly2 = 62 + fall * 22;
      const cpY = 62 + fall * 6;
      ribbonLRef.current.setAttribute('d', `M54 62 Q88 ${cpY.toFixed(1)} ${lx2.toFixed(1)} ${ly2.toFixed(1)}`);
    }
    if (ribbonRRef.current) {
      const rx2 = 124 + fall * 24;
      const ry2 = 62 + fall * 22;
      const cpY = 62 + fall * 6;
      ribbonRRef.current.setAttribute('d', `M194 62 Q160 ${cpY.toFixed(1)} ${rx2.toFixed(1)} ${ry2.toFixed(1)}`);
    }

    // Entrance doors part revealing warm interior light
    const openOffset = doors * 22;
    if (doorLRef.current) {
      doorLRef.current.setAttribute('x', String((86 - openOffset * 0.65).toFixed(1)));
      doorLRef.current.setAttribute('width', String(Math.max(8, 37 - openOffset * 0.55).toFixed(1)));
    }
    if (doorRRef.current) {
      doorRRef.current.setAttribute('x', String((125 + openOffset * 1.2).toFixed(1)));
      doorRRef.current.setAttribute('width', String(Math.max(8, 37 - openOffset * 0.55).toFixed(1)));
    }
    if (glowRef.current) {
      glowRef.current.setAttribute('opacity', String((0.1 + doors * 0.85).toFixed(3)));
    }
  };

  useEffect(() => {
    apply(1);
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
      <defs>
        <linearGradient id="pg02-inau-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9E33" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#1B2A4D" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Architectural entrance portal */}
      <rect x="74" y="14" width="100" height="72" fill="#0B1325" stroke="rgba(247,244,236,0.28)" strokeWidth="1" />
      <rect x="74" y="14" width="100" height="10" fill="#182848" />
      <text x="124" y="21" fontSize="4.6" fontFamily="monospace" fontWeight="700" fill="#FF8500" textAnchor="middle" letterSpacing="0.9">
        RRGI EXHIBITION 2026
      </text>

      {/* Warm interior illumination */}
      <rect ref={glowRef} x="86" y="26" width="76" height="58" fill="url(#pg02-inau-glow)" opacity="0.9" />

      {/* Opening double glass doors */}
      <rect ref={doorLRef} x="72" y="26" width="25" height="58" fill="#162442" stroke="rgba(247,244,236,0.3)" strokeWidth="0.9" />
      <rect ref={doorRRef} x="151" y="26" width="25" height="58" fill="#162442" stroke="rgba(247,244,236,0.3)" strokeWidth="0.9" />

      {/* Ground baseline */}
      <line x1="20" y1="86" x2="228" y2="86" stroke="rgba(247,244,236,0.28)" strokeWidth="1" />

      {/* Brass ceremonial stanchions */}
      <rect x="52" y="54" width="4" height="32" fill="#D8AA46" />
      <circle cx="54" cy="52" r="3.5" fill="#F2CB6B" />
      <rect x="46" y="84" width="16" height="3" fill="#B5892E" />
      <rect x="192" y="54" width="4" height="32" fill="#D8AA46" />
      <circle cx="194" cy="52" r="3.5" fill="#F2CB6B" />
      <rect x="186" y="84" width="16" height="3" fill="#B5892E" />

      {/* Red satin ceremonial ribbon */}
      <path ref={ribbonLRef} d="M54 62 Q88 68 100 84" fill="none" stroke="#C93632" strokeWidth="4.5" strokeLinecap="round" />
      <path ref={ribbonRRef} d="M194 62 Q160 68 148 84" fill="none" stroke="#C93632" strokeWidth="4.5" strokeLinecap="round" />

      {/* Articulated golden ceremonial scissors */}
      <g ref={scissorsRef} transform="translate(124 80)" opacity="0.28">
        <line ref={bladeTRef} x1="-2" y1="0" x2="18" y2="-3" stroke="#F2CB6B" strokeWidth="2.2" strokeLinecap="round" />
        <line ref={bladeBRef} x1="-2" y1="0" x2="18" y2="3" stroke="#C99B36" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="-11" cy="-5" r="4" fill="none" stroke="#F2CB6B" strokeWidth="1.8" />
        <circle cx="-11" cy="5" r="4" fill="none" stroke="#F2CB6B" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="1.8" fill="#FFFFFF" />
      </g>

      <text x="16" y="99" fontSize="6.4" fontFamily="monospace" fontWeight="600" fill="rgba(247,244,236,0.68)" letterSpacing="0.7">
        RIBBON CUT → DOORS OPEN → HALL LIT
      </text>
    </svg>
  );
});
