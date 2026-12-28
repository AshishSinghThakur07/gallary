import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 01 · Activity 01 — Idea Development.
 * Sequence: bulb filament illuminates -> hardcover notebook opens ->
 * drafting sketches self-draw -> conceptual prototype rotates into position.
 */
export const IdeaDevelopmentAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function IdeaDevelopmentAnim({ reducedMotion }, ref) {
  const glowRef = useRef<SVGCircleElement>(null);
  const filamentRef = useRef<SVGPathElement>(null);
  const coverRef = useRef<SVGGElement>(null);
  const sketchRefs = useRef<(SVGPathElement | null)[]>([]);
  const protoRef = useRef<SVGGElement>(null);
  const raysRef = useRef<SVGGElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const bulb = Math.min(1, c / 0.35);
    const open = Math.max(0, Math.min(1, (c - 0.12) / 0.32));
    const draw = Math.max(0, Math.min(1, (c - 0.32) / 0.42));
    const proto = Math.max(0, Math.min(1, (c - 0.58) / 0.42));

    if (glowRef.current) {
      glowRef.current.setAttribute('opacity', String((0.12 + bulb * 0.52).toFixed(3)));
      glowRef.current.setAttribute('r', String((14 + bulb * 12).toFixed(1)));
    }
    if (filamentRef.current) {
      filamentRef.current.setAttribute('stroke', bulb > 0.25 ? '#FF8500' : '#8A92A1');
    }
    if (raysRef.current) {
      raysRef.current.setAttribute('opacity', String(bulb.toFixed(3)));
      raysRef.current.setAttribute(
        'transform',
        `translate(52 38) scale(${(0.75 + bulb * 0.25).toFixed(3)}) translate(-52 -38)`,
      );
    }
    if (coverRef.current) {
      const sx = Math.max(0.18, open);
      coverRef.current.setAttribute(
        'transform',
        `translate(108 66) scale(${sx.toFixed(3)} 1) translate(-108 -66)`,
      );
    }
    sketchRefs.current.forEach((el, idx) => {
      if (!el) return;
      const u = Math.max(0, Math.min(1, (draw * 1.45 - idx * 0.16) / 0.72));
      el.setAttribute('stroke-dashoffset', String((1 - u).toFixed(3)));
    });
    if (protoRef.current) {
      const rot = -28 + proto * 28;
      const lift = (1 - proto) * 10;
      protoRef.current.setAttribute(
        'transform',
        `translate(200 ${(56 + lift).toFixed(1)}) rotate(${rot.toFixed(1)})`,
      );
      protoRef.current.setAttribute('opacity', String((0.15 + proto * 0.85).toFixed(3)));
    }
  };

  useEffect(() => {
    apply(1);
  }, []);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.0, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.1, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Subtle architectural drafting grid */}
      <g stroke="rgba(16,27,53,0.07)" strokeWidth="0.7">
        <line x1="12" y1="88" x2="236" y2="88" />
        <line x1="12" y1="54" x2="236" y2="54" strokeDasharray="2 3" />
      </g>

      {/* Lightbulb */}
      <circle ref={glowRef} cx="52" cy="38" r="26" fill="#FF8500" opacity="0.64" />
      <g ref={raysRef} stroke="#FF8500" strokeWidth="1.4" strokeLinecap="round" opacity="1">
        <line x1="52" y1="10" x2="52" y2="15" />
        <line x1="30" y1="20" x2="34" y2="24" />
        <line x1="74" y1="20" x2="70" y2="24" />
        <line x1="22" y1="38" x2="28" y2="38" />
        <line x1="82" y1="38" x2="76" y2="38" />
      </g>
      <path
        d="M41 44a14 14 0 1 1 22 0c-2 2.4-3.4 5-3.8 8H44.8c-.4-3-1.8-5.6-3.8-8Z"
        fill="#FFF9EC"
        stroke="#101B35"
        strokeWidth="1.5"
      />
      <path
        ref={filamentRef}
        d="M47 52v-8l3-3 2 3 2-3 3 3v8"
        fill="none"
        stroke="#FF8500"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect x="44" y="54" width="16" height="5" rx="1" fill="#101B35" />
      <rect x="46" y="60" width="12" height="3.5" rx="1" fill="#59626E" />
      <line x1="40" y1="88" x2="64" y2="88" stroke="#101B35" strokeWidth="1.2" />

      {/* Open Engineering Notebook */}
      <g transform="translate(0 0)">
        {/* Back spine + right fixed page */}
        <rect x="106" y="34" width="54" height="52" rx="1.5" fill="#101B35" />
        <rect x="109" y="36" width="49" height="48" fill="#FFFFFF" stroke="rgba(16,27,53,0.22)" strokeWidth="0.8" />
        {/* Opening left page */}
        <g ref={coverRef}>
          <rect x="64" y="36" width="44" height="48" fill="#FAF7F0" stroke="rgba(16,27,53,0.24)" strokeWidth="0.8" />
          <line x1="70" y1="45" x2="100" y2="45" stroke="rgba(16,27,53,0.16)" strokeWidth="1" />
          <line x1="70" y1="53" x2="96" y2="53" stroke="rgba(16,27,53,0.16)" strokeWidth="1" />
          <line x1="70" y1="61" x2="99" y2="61" stroke="rgba(16,27,53,0.16)" strokeWidth="1" />
          <line x1="70" y1="69" x2="88" y2="69" stroke="#C93632" strokeWidth="1.2" />
        </g>
        <line x1="108" y1="34" x2="108" y2="86" stroke="#FF8500" strokeWidth="1.2" />

        {/* Self-drawing engineering sketch lines on right page */}
        <path
          ref={(el) => { sketchRefs.current[0] = el; }}
          d="M117 70 L132 52 L149 70 Z"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
          fill="none"
          stroke="#101B35"
          strokeWidth="1.35"
        />
        <path
          ref={(el) => { sketchRefs.current[1] = el; }}
          d="M132 52 L132 42 M122 45 L143 45"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
          fill="none"
          stroke="#FF8500"
          strokeWidth="1.2"
        />
        <path
          ref={(el) => { sketchRefs.current[2] = el; }}
          d="M117 76 L149 76"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={0}
          fill="none"
          stroke="#C93632"
          strokeWidth="1"
        />
      </g>

      {/* Connector arrow */}
      <path d="M164 60 H177" stroke="rgba(16,27,53,0.35)" strokeWidth="1" strokeDasharray="2 2" />

      {/* Rotating conceptual prototype gear/cube */}
      <g ref={protoRef} transform="translate(200 56)">
        <polygon points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10" fill="#101B35" />
        <polygon points="0,-20 18,-10 0,0 -18,-10" fill="#FAF7F0" stroke="#101B35" strokeWidth="0.9" />
        <polygon points="0,0 18,-10 18,10 0,20" fill="#1D2F57" />
        <polygon points="0,0 -18,-10 -18,10 0,20" fill="#101B35" />
        <circle cx="0" cy="-10" r="3.4" fill="#FF8500" />
      </g>

      <text x="12" y="99" fontSize="6.4" fontFamily="monospace" fontWeight="600" fill="#59626E" letterSpacing="0.7">
        BULB → SKETCH → CONCEPT
      </text>
    </svg>
  );
});
