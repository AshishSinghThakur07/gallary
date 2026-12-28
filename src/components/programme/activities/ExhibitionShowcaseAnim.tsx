import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 02 · Activity 02 — Physical Exhibition Showcase (Deep Navy surface).
 * Conceptual isometric exhibition hall with assembling stalls, warm lighting
 * activation, and moving miniature visitors (not a literal floor plan).
 */
export const ExhibitionShowcaseAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function ExhibitionShowcaseAnim({ reducedMotion }, ref) {
  const stallRefs = useRef<(SVGGElement | null)[]>([]);
  const lightRef = useRef<SVGGElement>(null);
  const visitorRefs = useRef<(SVGCircleElement | null)[]>([]);
  const { runCycle, settle } = useProgrammeAnimation();

  const stalls = useMemo(() => {
    const coords = [
      { c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 },
      { c: 0, r: 1 }, { c: 2, r: 1 },
      { c: 0, r: 2 }, { c: 1, r: 2 }, { c: 2, r: 2 },
    ];
    return coords.map(({ c, r }, i) => ({
      i,
      x: 124 + (c - r) * 28,
      y: 26 + (c + r) * 14,
    }));
  }, []);

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    stalls.forEach((_, idx) => {
      const g = stallRefs.current[idx];
      if (!g) return;
      const u = Math.max(0, Math.min(1, (c * 1.65 - idx * 0.1) / 0.55));
      const drop = (1 - u) * -12;
      g.setAttribute('transform', `translate(${stalls[idx].x} ${(stalls[idx].y + drop).toFixed(1)})`);
      g.setAttribute('opacity', String((0.12 + u * 0.88).toFixed(3)));
    });
    if (lightRef.current) {
      const lit = Math.max(0, Math.min(1, (c - 0.45) / 0.4));
      lightRef.current.setAttribute('opacity', String(lit.toFixed(3)));
    }
    visitorRefs.current.forEach((dot, idx) => {
      if (!dot) return;
      const walk = Math.max(0, Math.min(1, (c - 0.5) / 0.5));
      const base = idx === 0 ? [84, 62, 134, 37] : idx === 1 ? [164, 58, 114, 83] : [96, 44, 152, 72];
      dot.setAttribute('cx', (base[0] + (base[2] - base[0]) * walk).toFixed(1));
      dot.setAttribute('cy', (base[1] + (base[3] - base[1]) * walk).toFixed(1));
      dot.setAttribute('opacity', walk > 0.05 ? '1' : '0.2');
    });
  };

  useEffect(() => {
    apply(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.25, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.35, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Conceptual isometric hall plinth */}
      <polygon points="124,14 216,54 124,90 32,54" fill="#182747" stroke="rgba(247,244,236,0.25)" strokeWidth="0.9" />
      <polygon points="32,54 124,90 124,95 32,59" fill="#0E182E" />
      <polygon points="216,54 124,90 124,95 216,59" fill="#0B1324" />

      {/* Circulation pathway */}
      <path d="M68 54 L124 76 L180 54 L124 32 Z" fill="none" stroke="rgba(255,133,0,0.4)" strokeWidth="1.2" strokeDasharray="3 2" />

      {/* Display lighting halo */}
      <g ref={lightRef} opacity="1">
        <ellipse cx="124" cy="52" rx="64" ry="22" fill="rgba(255,133,0,0.1)" />
      </g>

      {/* Assembling miniature exhibition stalls */}
      {stalls.map((s) => (
        <g
          key={s.i}
          ref={(el) => { stallRefs.current[s.i] = el; }}
          transform={`translate(${s.x} ${s.y})`}
        >
          <polygon points="-13,6 0,12 13,6 0,0" fill="rgba(0,0,0,0.28)" transform="translate(0 7)" />
          <polygon points="-12,0 0,6 0,14 -12,8" fill="#233761" />
          <polygon points="12,0 0,6 0,14 12,8" fill="#172646" />
          <polygon points="-12,0 0,-6 12,0 0,6" fill="#F7F4EC" stroke="rgba(16,27,53,0.35)" strokeWidth="0.6" />
          <rect x="-3" y="-2" width="6" height="3.2" fill={s.i % 3 === 1 ? '#FF8500' : '#C93632'} />
        </g>
      ))}

      {/* Miniature visitors walking circulation paths */}
      <circle ref={(el) => { visitorRefs.current[0] = el; }} cx="134" cy="37" r="2.2" fill="#FF8500" />
      <circle ref={(el) => { visitorRefs.current[1] = el; }} cx="114" cy="83" r="2.2" fill="#F7F4EC" />
      <circle ref={(el) => { visitorRefs.current[2] = el; }} cx="152" cy="72" r="2.2" fill="#FF8500" />

      <text x="16" y="101" fontSize="6.1" fontFamily="monospace" fontWeight="600" fill="rgba(247,244,236,0.68)" letterSpacing="0.6">
        CONCEPTUAL HALL LAYOUT — STALLS &amp; VISITORS
      </text>
    </svg>
  );
});
