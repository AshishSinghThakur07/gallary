import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from '../useProgrammeAnimation';

/**
 * Day 02 · Activity 03 — Live Engineering Demonstrations (Deep Navy surface).
 * Multidisciplinary arena: PCB pulses, articulated robotic arm, spinning
 * mechanical flywheel, autonomous rover, tilting solar array, lab beaker ripples.
 */
export const LiveDemonstrationsAnim = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function LiveDemonstrationsAnim({ reducedMotion }, ref) {
  const pcbRef = useRef<SVGPathElement>(null);
  const armRef = useRef<SVGGElement>(null);
  const gearRef = useRef<SVGGElement>(null);
  const roverRef = useRef<SVGGElement>(null);
  const solarRef = useRef<SVGGElement>(null);
  const rippleRef = useRef<SVGEllipseElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    if (pcbRef.current) {
      pcbRef.current.setAttribute('stroke-dashoffset', String((1 - Math.min(1, c * 2.2)).toFixed(3)));
    }
    if (armRef.current) {
      const ang = -28 + Math.sin(c * Math.PI * 1.4) * 32;
      armRef.current.setAttribute('transform', `translate(46 72) rotate(${ang.toFixed(1)})`);
    }
    if (gearRef.current) {
      gearRef.current.setAttribute('transform', `translate(106 54) rotate(${(c * 240).toFixed(1)})`);
    }
    if (roverRef.current) {
      const rx = 82 + c * 54;
      roverRef.current.setAttribute('transform', `translate(${rx.toFixed(1)} 78)`);
    }
    if (solarRef.current) {
      const tilt = -22 + c * 22;
      solarRef.current.setAttribute('transform', `translate(166 56) rotate(${tilt.toFixed(1)})`);
    }
    if (rippleRef.current) {
      const rScale = (c * 2) % 1;
      rippleRef.current.setAttribute('rx', String((4 + rScale * 7).toFixed(1)));
      rippleRef.current.setAttribute('opacity', String((1 - rScale * 0.7).toFixed(2)));
    }
  };

  useEffect(() => {
    apply(1);
  }, []);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.3, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.4, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Shared PCB trace bus along base */}
      <line x1="16" y1="86" x2="232" y2="86" stroke="rgba(247,244,236,0.16)" strokeWidth="1" />
      <path
        ref={pcbRef}
        d="M16 86 H76 L84 78 H148 L156 86 H232"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        fill="none"
        stroke="#FF8500"
        strokeWidth="1.5"
      />

      {/* 1. Industrial Robotic Arm */}
      <rect x="36" y="72" width="20" height="14" rx="1" fill="#233761" stroke="rgba(247,244,236,0.28)" strokeWidth="0.9" />
      <g ref={armRef} transform="translate(46 72) rotate(-14)">
        <line x1="0" y1="0" x2="-8" y2="-28" stroke="#F7F4EC" strokeWidth="4" strokeLinecap="round" />
        <line x1="-8" y1="-28" x2="18" y2="-38" stroke="#FF8500" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="0" cy="0" r="3" fill="#101B35" stroke="#FF8500" strokeWidth="1.2" />
        <circle cx="-8" cy="-28" r="2.6" fill="#101B35" stroke="#F7F4EC" strokeWidth="1.2" />
        <rect x="16" y="-42" width="6" height="6" fill="#C93632" />
      </g>

      {/* 2. Mechanical Flywheel / Engine Gear */}
      <g ref={gearRef} transform="translate(106 54) rotate(240)">
        <circle r="15" fill="none" stroke="rgba(247,244,236,0.75)" strokeWidth="3" strokeDasharray="5 3" />
        <circle r="8" fill="#1B2B4E" stroke="#FF8500" strokeWidth="1.5" />
        <line x1="-12" y1="0" x2="12" y2="0" stroke="#F7F4EC" strokeWidth="1.3" />
        <line x1="0" y1="-12" x2="0" y2="12" stroke="#F7F4EC" strokeWidth="1.3" />
      </g>

      {/* 3. Autonomous Rover */}
      <g ref={roverRef} transform="translate(136 78)">
        <rect x="-12" y="-8" width="24" height="7" rx="1.5" fill="#F7F4EC" />
        <rect x="-4" y="-12" width="8" height="4" fill="#FF8500" />
        <circle cx="-7" cy="0" r="3.4" fill="#0B1325" stroke="#F7F4EC" strokeWidth="1.2" />
        <circle cx="7" cy="0" r="3.4" fill="#0B1325" stroke="#F7F4EC" strokeWidth="1.2" />
      </g>

      {/* 4. Tilting Solar Array */}
      <line x1="166" y1="56" x2="166" y2="86" stroke="rgba(247,244,236,0.5)" strokeWidth="2.2" />
      <g ref={solarRef} transform="translate(166 56)">
        <rect x="-16" y="-8" width="32" height="10" fill="#1C4B82" stroke="#F7F4EC" strokeWidth="0.9" />
        <line x1="-5" y1="-8" x2="-5" y2="2" stroke="rgba(247,244,236,0.5)" strokeWidth="0.7" />
        <line x1="5" y1="-8" x2="5" y2="2" stroke="rgba(247,244,236,0.5)" strokeWidth="0.7" />
      </g>

      {/* 5. Scientific Beaker + Ripples */}
      <g transform="translate(212 64)">
        <path d="M-11 -22 H11 L14 20 H-14 Z" fill="rgba(247,244,236,0.12)" stroke="#F7F4EC" strokeWidth="1.2" />
        <path d="M-12 2 H12 L13 19 H-13 Z" fill="rgba(255,133,0,0.48)" />
        <ellipse ref={rippleRef} cx="0" cy="2" rx="6" ry="1.8" fill="none" stroke="#FFFFFF" strokeWidth="0.9" />
      </g>

      <text x="16" y="100" fontSize="6.1" fontFamily="monospace" fontWeight="600" fill="rgba(247,244,236,0.68)" letterSpacing="0.6">
        ROBOTICS · ENGINE · ROVER · SOLAR · LAB
      </text>
    </svg>
  );
});
