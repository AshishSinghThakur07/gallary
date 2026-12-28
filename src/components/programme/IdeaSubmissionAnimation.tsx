import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  useProgrammeAnimation,
  type ProgrammeActivityHandle,
} from './useProgrammeAnimation';

const RING_R = 22;
const RING_LEN = 2 * Math.PI * RING_R;

/**
 * Day 01 · Activity 03 — Online Idea Submission (dedicated module per PG-02).
 * Visualizes presentation document merging -> travelling toward upload dock ->
 * circular progress ring completing -> confirmation checkmark drawing.
 * Clearly labeled as illustrative — never implies a live file submission.
 */
export const IdeaSubmissionAnimation = forwardRef<
  ProgrammeActivityHandle,
  { reducedMotion: boolean }
>(function IdeaSubmissionAnimation({ reducedMotion }, ref) {
  const fileRef = useRef<SVGGElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<SVGTextElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const beamRef = useRef<SVGLineElement>(null);
  const { runCycle, settle } = useProgrammeAnimation();

  const apply = (p: number) => {
    const c = Math.max(0, Math.min(1, p));
    const move = Math.min(1, c / 0.36);
    const upload = Math.max(0, Math.min(1, (c - 0.28) / 0.48));
    const tick = Math.max(0, Math.min(1, (c - 0.72) / 0.28));

    if (fileRef.current) {
      const tx = move * 56;
      const sc = 1 - Math.max(0, (c - 0.32) / 0.25) * 0.16;
      fileRef.current.setAttribute(
        'transform',
        `translate(${(42 + tx).toFixed(1)} 48) scale(${sc.toFixed(3)})`,
      );
      fileRef.current.setAttribute('opacity', String(upload > 0.85 ? 0.35 : 1));
    }

    if (beamRef.current) {
      beamRef.current.setAttribute('opacity', move > 0.1 && upload < 0.95 ? '0.8' : '0.18');
    }

    if (ringRef.current) {
      ringRef.current.setAttribute(
        'stroke-dashoffset',
        String((RING_LEN * (1 - upload)).toFixed(2)),
      );
    }

    if (pctRef.current) {
      pctRef.current.textContent = tick > 0.45 ? '' : `${Math.round(upload * 100)}%`;
    }

    if (checkRef.current) {
      checkRef.current.setAttribute('stroke-dashoffset', String((1 - tick).toFixed(3)));
      checkRef.current.setAttribute('opacity', tick > 0.05 ? '1' : '0');
    }
  };

  useEffect(() => {
    apply(1);
  }, []);

  useImperativeHandle(ref, () => ({
    reveal: () => runCycle(apply, { kind: 'reveal', forwardSec: 2.15, reducedMotion }),
    rewindAndReplay: () =>
      runCycle(apply, { kind: 'rewind', forwardSec: 2.25, reducedMotion }),
    settle: () => settle(apply),
  }));

  return (
    <svg
      viewBox="0 0 248 104"
      className="w-full h-auto block select-none"
      aria-hidden="true"
    >
      {/* Dashed transfer path */}
      <line
        ref={beamRef}
        x1="62"
        y1="48"
        x2="162"
        y2="48"
        stroke="#FF8500"
        strokeWidth="1.4"
        strokeDasharray="4 3"
        opacity="0.25"
      />

      {/* Upload target frame */}
      <rect
        x="156"
        y="16"
        width="76"
        height="64"
        rx="2"
        fill="#FFFFFF"
        stroke="#101B35"
        strokeWidth="1.3"
        strokeDasharray="4 2"
      />

      {/* Circular progress indicator */}
      <circle
        cx="194"
        cy="48"
        r={RING_R}
        fill="rgba(255,133,0,0.08)"
        stroke="rgba(16,27,53,0.14)"
        strokeWidth="3.5"
      />
      <circle
        ref={ringRef}
        cx="194"
        cy="48"
        r={RING_R}
        fill="none"
        stroke="#FF8500"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={RING_LEN}
        strokeDashoffset={0}
        transform="rotate(-90 194 48)"
      />

      <text
        ref={pctRef}
        x="194"
        y="51"
        fontSize="8.5"
        fontFamily="monospace"
        fontWeight="700"
        fill="#101B35"
        textAnchor="middle"
      />

      <path
        ref={checkRef}
        d="M185 48 l6.5 6.5 12 -13"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        fill="none"
        stroke="#101B35"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Presentation file card */}
      <g ref={fileRef} transform="translate(98 48) scale(0.84)">
        <rect x="-24" y="-22" width="42" height="48" rx="1.5" fill="#101B35" opacity="0.14" transform="translate(3 3)" />
        <rect x="-24" y="-22" width="42" height="48" rx="1.5" fill="#FFFFFF" stroke="#101B35" strokeWidth="1.4" />
        <polygon points="6,-22 18,-22 18,-10" fill="#EFEBE0" stroke="#101B35" strokeWidth="1" />
        <rect x="-17" y="-12" width="18" height="3.2" fill="#101B35" />
        <rect x="-17" y="-5" width="26" height="10" fill="rgba(255,133,0,0.22)" stroke="#FF8500" strokeWidth="0.8" />
        <rect x="-17" y="10" width="26" height="2" fill="rgba(16,27,53,0.26)" />
        <rect x="-17" y="15" width="19" height="2" fill="rgba(16,27,53,0.22)" />
        <rect x="-17" y="19" width="13" height="4" rx="0.6" fill="#C93632" />
        <text x="-10.5" y="22.3" fontSize="3.4" fontFamily="monospace" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
          PPT
        </text>
      </g>

      <text x="16" y="99" fontSize="6.4" fontFamily="monospace" fontWeight="600" fill="#59626E" letterSpacing="0.6">
        ILLUSTRATIVE UPLOAD FLOW — PREVIEW ONLY
      </text>
    </svg>
  );
});
