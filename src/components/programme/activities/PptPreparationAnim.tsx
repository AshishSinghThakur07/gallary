import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 01 · Activity 02 — PPT Preparation.
 * Sequence: laptop lid hinges open -> presentation slides cascade ->
 * schematic & text blocks reveal -> bar chart draws -> deck completes.
 */
export const PptPreparationAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function PptPreparationAnim({ reducedMotion }, ref) {
  const lidRef = useRef<SVGGElement>(null);
  const slideRefs = useRef<(SVGGElement | null)[]>([]);
  const barRefs = useRef<(SVGRectElement | null)[]>([]);
  const checkRef = useRef<SVGPathElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const bars = [10, 17, 23, 30];

  const apply = useCallback((p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const lidOpen = Math.min(1, c / 0.28);
    const slides = Math.max(0, Math.min(1, (c - 0.18) / 0.42));
    const chart = Math.max(0, Math.min(1, (c - 0.5) / 0.34));
    const done = Math.max(0, Math.min(1, (c - 0.82) / 0.18));

    if (lidRef.current) {
      const sy = 0.16 + lidOpen * 0.84;
      lidRef.current.setAttribute(
        'transform',
        `translate(78 76) scale(1 ${sy.toFixed(3)}) translate(-78 -76)`,
      );
    }

    slideRefs.current.forEach((g, idx) => {
      if (!g) return;
      const u = Math.max(0, Math.min(1, (slides * 1.4 - idx * 0.22) / 0.72));
      const tx = (1 - u) * -14;
      const ty = (1 - u) * 8;
      g.setAttribute('opacity', String((0.1 + u * 0.9).toFixed(3)));
      g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`);
    });

    barRefs.current.forEach((rect, idx) => {
      if (!rect) return;
      const targetH = [10, 17, 23, 30][idx];
      const u = Math.max(0, Math.min(1, (chart * 1.5 - idx * 0.16) / 0.65));
      const h = Math.max(1, targetH * u);
      rect.setAttribute('height', h.toFixed(1));
      rect.setAttribute('y', String((66 - h).toFixed(1)));
    });

    if (checkRef.current) {
      checkRef.current.setAttribute('stroke-dashoffset', String((1 - done).toFixed(3)));
    }
  }, []);

  useEffect(() => {
    apply(1);
  }, [apply]);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.1, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.2, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Laptop shell */}
      <g ref={lidRef}>
        <rect x="26" y="18" width="104" height="58" rx="3" fill="#101B35" />
        <rect x="31" y="23" width="94" height="48" rx="1" fill="#F7F4EC" />

        {/* Miniature header bar inside active slide */}
        <rect x="36" y="28" width="40" height="4" fill="#101B35" />
        <rect x="36" y="35" width="26" height="2.5" fill="#C93632" />
        <rect x="36" y="42" width="38" height="2" fill="rgba(16,27,53,0.28)" />
        <rect x="36" y="47" width="34" height="2" fill="rgba(16,27,53,0.28)" />
        <rect x="36" y="52" width="30" height="2" fill="rgba(16,27,53,0.2)" />

        {/* Self-drawing illustrative chart */}
        <rect x="81" y="30" width="39" height="37" fill="#FFFFFF" stroke="rgba(16,27,53,0.16)" strokeWidth="0.7" />
        {bars.map((h, i) => (
          <rect
            key={i}
            ref={(el) => { barRefs.current[i] = el; }}
            x={85 + i * 8}
            y={66 - h}
            width="5.5"
            height={h}
            fill={i === 3 ? '#FF8500' : '#101B35'}
          />
        ))}
      </g>

      {/* Laptop metallic base */}
      <path d="M14 76 H142 L134 83 H22 Z" fill="#CBD1DB" stroke="#101B35" strokeWidth="1" />
      <rect x="66" y="77.5" width="24" height="2" fill="#59626E" />

      {/* Cascading generic slide cards (illustrative categories) */}
      <g ref={(el) => { slideRefs.current[0] = el; }}>
        <rect x="148" y="20" width="44" height="26" fill="#FFFFFF" stroke="rgba(16,27,53,0.26)" strokeWidth="0.9" />
        <rect x="152" y="24" width="20" height="2.5" fill="#101B35" />
        <text x="152" y="36" fontSize="5.2" fontFamily="monospace" fill="#59626E">01 PROBLEM</text>
        <rect x="152" y="40" width="34" height="1.5" fill="rgba(16,27,53,0.22)" />
      </g>
      <g ref={(el) => { slideRefs.current[1] = el; }}>
        <rect x="166" y="36" width="44" height="26" fill="#FAF7F0" stroke="rgba(16,27,53,0.28)" strokeWidth="0.9" />
        <rect x="170" y="40" width="24" height="2.5" fill="#C93632" />
        <text x="170" y="52" fontSize="5.2" fontFamily="monospace" fill="#59626E">02 IDEA</text>
        <rect x="170" y="56" width="32" height="1.5" fill="rgba(16,27,53,0.22)" />
      </g>
      <g ref={(el) => { slideRefs.current[2] = el; }}>
        <rect x="184" y="52" width="52" height="28" fill="#101B35" stroke="#FF8500" strokeWidth="1" />
        <rect x="189" y="57" width="26" height="2.5" fill="#FF8500" />
        <text x="189" y="69" fontSize="5.2" fontFamily="monospace" fill="#F7F4EC">03 PRINCIPLE</text>
        <path
          ref={checkRef}
          d="M222 68 l3 3 6 -6"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
          fill="none"
          stroke="#FF8500"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      <text x="14" y="99" fontSize="6.4" fontFamily="monospace" fontWeight="600" fill="#59626E" letterSpacing="0.7">
        ILLUSTRATIVE SLIDE ASSEMBLY
      </text>
    </svg>
  );
});
