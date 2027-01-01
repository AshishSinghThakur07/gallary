import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ENTRANCE_POLICY } from '../exhibition-entrance/config/entrancePolicy';
import { writeEntranceSession } from '../exhibition-entrance/utils/sessionStorageUtils';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOBILE_GEAR_TRAIN } from './gearPaths';
import './mobilePreloader.css';

export interface MobilePreloaderProps {
  active: boolean;
  onComplete: () => void;
}

type MobilePreloaderPhase = 'playing' | 'closing' | 'opening';

const MIN_PLAY_MS = 2250;
const FONT_READY_CAP_MS = 900;
const ASSET_READY_CAP_MS = 2400;
const FAIL_OPEN_CEILING_MS = 3800;
const CLOSE_PANEL_MS = 260;
const OPEN_PANEL_MS = 440;

/**
 * Dedicated portrait-first mobile preloader inspired by the desktop
 * Exhibition Assembly preloader (deep navy studio, brushed metals, warm
 * ivory surfaces, copper/blue/orange semiconductor system, white wordmark
 * plate, hairline progress bar, and sliding gateway exit).
 *
 * Strictly isolated from the desktop preloader: loaded lazily only below
 * 768px so desktop never downloads or executes any mobile preloader code.
 */
export default function MobilePreloader({
  active,
  onComplete,
}: MobilePreloaderProps) {
  const uid = useId().replace(/:/g, '');
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<MobilePreloaderPhase>('playing');

  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);
  const exitingRef = useRef(false);
  const readyRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const finalize = useCallback(
    (outcome: 'completed' | 'skipped' | 'reduced-motion' | 'failed-open') => {
      if (doneRef.current) return;
      doneRef.current = true;
      writeEntranceSession(outcome);
      onCompleteRef.current();
    },
    [],
  );

  // Mid-run reduced-motion toggle bypasses immediately
  useEffect(() => {
    if (active && reducedMotion && ENTRANCE_POLICY.bypassOnReducedMotion) {
      finalize('reduced-motion');
    }
  }, [active, reducedMotion, finalize]);

  useEffect(() => {
    if (!active || reducedMotion) return;
    doneRef.current = false;
    exitingRef.current = false;
    readyRef.current = false;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const startTime = performance.now();
    let rafId: number | null = null;
    let closeTimer: number | null = null;
    let openTimer: number | null = null;

    const triggerExit = (outcome: 'completed' | 'failed-open' = 'completed') => {
      if (exitingRef.current || doneRef.current) return;
      exitingRef.current = true;
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = 'scaleX(1)';
      }
      setPhase('closing');
      closeTimer = window.setTimeout(() => {
        setPhase('opening');
        openTimer = window.setTimeout(() => {
          finalize(outcome);
        }, OPEN_PANEL_MS);
      }, CLOSE_PANEL_MS);
    };

    // Essential readiness check (fonts + document load), bounded so slow assets never block
    let fontsDone = typeof document === 'undefined' || !('fonts' in document);
    let docDone = typeof document === 'undefined' || document.readyState === 'complete';

    const checkReady = () => {
      if (fontsDone && docDone) {
        readyRef.current = true;
      }
    };
    checkReady();

    let fontCap: number | null = null;
    if (!fontsDone) {
      fontCap = window.setTimeout(() => {
        fontsDone = true;
        checkReady();
      }, FONT_READY_CAP_MS);
      document.fonts.ready.then(
        () => {
          if (fontCap !== null) window.clearTimeout(fontCap);
          fontsDone = true;
          checkReady();
        },
        () => {
          if (fontCap !== null) window.clearTimeout(fontCap);
          fontsDone = true;
          checkReady();
        },
      );
    }

    const onLoad = () => {
      docDone = true;
      checkReady();
    };
    let assetCap: number | null = null;
    if (!docDone) {
      window.addEventListener('load', onLoad, { once: true });
      assetCap = window.setTimeout(() => {
        docDone = true;
        checkReady();
      }, ASSET_READY_CAP_MS);
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (ENTRANCE_POLICY.allowEscapeKeyDismiss && event.key === 'Escape') {
        event.preventDefault();
        finalize('skipped');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const failOpenTimer = window.setTimeout(() => {
      triggerExit('failed-open');
    }, FAIL_OPEN_CEILING_MS);

    const tick = (now: number) => {
      if (exitingRef.current || doneRef.current) return;
      const elapsed = now - startTime;
      const timelinePct = Math.min(readyRef.current ? 1 : 0.92, elapsed / MIN_PLAY_MS);
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${timelinePct.toFixed(4)})`;
      }
      if (elapsed >= MIN_PLAY_MS && readyRef.current) {
        triggerExit('completed');
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      if (openTimer !== null) window.clearTimeout(openTimer);
      if (fontCap !== null) window.clearTimeout(fontCap);
      if (assetCap !== null) window.clearTimeout(assetCap);
      window.clearTimeout(failOpenTimer);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active, reducedMotion, finalize]);

  if (!active) return null;

  const { main, right, left } = MOBILE_GEAR_TRAIN;

  const metalMain = `${uid}-mm`;
  const metalPinion = `${uid}-mp`;
  const ihsGrad = `${uid}-ihs`;
  const pcbGrad = `${uid}-pcb`;
  const copperGrad = `${uid}-cu`;
  const shadowSoft = `${uid}-ao`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RRGI TECHEXPO loading introduction"
      data-mobile-preloader
      data-phase={phase}
      className="mpre-root"
    >
      <div aria-hidden="true" className="mpre-grid" />
      <div aria-hidden="true" className="mpre-vignette" />

      <div className="mpre-stage">
        {/* Portrait mechanical drive + semiconductor PCB system */}
        <div className="mpre-svg-wrap" aria-hidden="true">
          <svg
            className="mpre-svg"
            viewBox="0 0 320 350"
            fill="none"
          >
            <defs>
              {/* Brushed machined steel gradient (main wheel) */}
              <linearGradient id={metalMain} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d8dee8" />
                <stop offset="28%" stopColor="#939ead" />
                <stop offset="56%" stopColor="#eef2f6" />
                <stop offset="82%" stopColor="#6c7686" />
                <stop offset="100%" stopColor="#a9b3c1" />
              </linearGradient>
              {/* Darker anodized industrial steel (flanking pinions) */}
              <linearGradient id={metalPinion} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b96a8" />
                <stop offset="44%" stopColor="#465267" />
                <stop offset="72%" stopColor="#758094" />
                <stop offset="100%" stopColor="#263248" />
              </linearGradient>
              {/* Matte semiconductor PCB substrate */}
              <linearGradient id={pcbGrad} x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#1d2c4b" />
                <stop offset="52%" stopColor="#15223c" />
                <stop offset="100%" stopColor="#0f1a30" />
              </linearGradient>
              {/* Matte brushed heat spreader (IHS) */}
              <linearGradient id={ihsGrad} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3c4962" />
                <stop offset="42%" stopColor="#253149" />
                <stop offset="75%" stopColor="#354159" />
                <stop offset="100%" stopColor="#1c263b" />
              </linearGradient>
              {/* Realistic warm etched copper traces */}
              <linearGradient id={copperGrad} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d39260" />
                <stop offset="50%" stopColor="#b06f42" />
                <stop offset="100%" stopColor="#8d5632" />
              </linearGradient>
              <radialGradient id={shadowSoft} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#060b16" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#060b16" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* ── PCB Substrate Plate (portrait center-lower deck) ── */}
            <g className="mpre-pcb-frame">
              {/* Soft contact shadow beneath board */}
              <ellipse cx="160" cy="318" rx="108" ry="11" fill={`url(#${shadowSoft})`} />
              {/* Lower PCB bevel edge thickness */}
              <rect x="44" y="156" width="232" height="160" rx="14" fill="#0a1222" />
              {/* Main board surface */}
              <rect
                x="44"
                y="150"
                width="232"
                height="160"
                rx="14"
                fill={`url(#${pcbGrad})`}
                stroke="#32466b"
                strokeWidth="1.2"
              />
              {/* Crisp top-left light rim highlight */}
              <path
                d="M58 151 H262 A12.5 12.5 0 0 1 274.5 163.5"
                stroke="#f7f4ec"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              {/* Subtle inner silkscreen courtyard outline */}
              <rect
                x="56"
                y="162"
                width="208"
                height="136"
                rx="8"
                stroke="#f7f4ec"
                strokeOpacity="0.1"
                strokeWidth="0.8"
                strokeDasharray="4 4"
              />
              {/* Four corner mounting holes with copper annular rings */}
              {[[59, 165], [261, 165], [59, 295], [261, 295]].map(([cx, cy]) => (
                <g key={`${cx}-${cy}`}>
                  <circle cx={cx} cy={cy} r="5.2" fill="#0d1729" stroke={`url(#${copperGrad})`} strokeWidth="1.5" />
                  <circle cx={cx} cy={cy} r="2.2" fill="#101b35" />
                </g>
              ))}
              {/* Subtle SMD decoupling capacitors along bottom-left / bottom-right */}
              {[[76, 268], [88, 268], [220, 268], [232, 268]].map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <rect x={x} y={y} width="8" height="12" rx="1.2" fill="#2c3a52" stroke="#6c788e" strokeWidth="0.6" />
                  <rect x={x} y={y} width="8" height="2.4" rx="0.6" fill="#c7d0dc" />
                  <rect x={x} y={y + 9.6} width="8" height="2.4" rx="0.6" fill="#c7d0dc" />
                </g>
              ))}
            </g>

            {/* ── Copper PCB Traces & Mechanical-to-Electronic Torque Bus ── */}
            <g className="mpre-copper-layer">
              {/* Vertical central bus linking main gear bearing down to CPU socket */}
              <path d="M156 112 V186" stroke={`url(#${copperGrad})`} strokeWidth="2" />
              <path d="M164 112 V186" stroke={`url(#${copperGrad})`} strokeWidth="2" />
              {/* Left flanking traces */}
              <path d="M114 214 H86 L74 202 V184" stroke={`url(#${copperGrad})`} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M114 230 H76 L64 242 V258" stroke={`url(#${copperGrad})`} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M114 246 H86 L80 252 V268" stroke={`url(#${copperGrad})`} strokeWidth="1.6" strokeLinejoin="round" />
              {/* Right flanking traces */}
              <path d="M206 214 H234 L246 202 V184" stroke={`url(#${copperGrad})`} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M206 230 H244 L256 242 V258" stroke={`url(#${copperGrad})`} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M206 246 H234 L240 252 V268" stroke={`url(#${copperGrad})`} strokeWidth="1.6" strokeLinejoin="round" />
              {/* Bottom output array traces */}
              <path d="M142 274 V288 L128 298" stroke={`url(#${copperGrad})`} strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M160 274 V300" stroke={`url(#${copperGrad})`} strokeWidth="1.9" />
              <path d="M178 274 V288 L192 298" stroke={`url(#${copperGrad})`} strokeWidth="1.7" strokeLinejoin="round" />

              {/* Copper via terminal pads */}
              <g className="mpre-node-dot">
                <circle cx="74" cy="184" r="3.2" fill="#ff8500" fillOpacity="0.28" stroke="#ff8500" strokeWidth="1.2" />
                <circle cx="246" cy="184" r="3.2" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.2" />
              </g>
              <g className="mpre-node-dot mpre-node-dot--late">
                <circle cx="64" cy="258" r="3.2" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.2" />
                <circle cx="256" cy="258" r="3.2" fill="#ff8500" fillOpacity="0.28" stroke="#ff8500" strokeWidth="1.2" />
                <circle cx="160" cy="300" r="3.4" fill="#ff8500" fillOpacity="0.32" stroke="#ff8500" strokeWidth="1.2" />
              </g>

              {/* Synchronized electrical pulses travelling inside copper pathways */}
              <path d="M156 112 V186" stroke="#ff8500" strokeWidth="2.1" className="mpre-pulse mpre-pulse--bus" />
              <path d="M164 112 V186" stroke="#60a5fa" strokeWidth="2.1" className="mpre-pulse mpre-pulse--bus" />

              <path d="M114 214 H86 L74 202 V184" stroke="#ff8500" strokeWidth="2" className="mpre-pulse mpre-pulse--orange-a" />
              <path d="M206 214 H234 L246 202 V184" stroke="#60a5fa" strokeWidth="2" className="mpre-pulse mpre-pulse--blue-a" />
              <path d="M114 230 H76 L64 242 V258" stroke="#60a5fa" strokeWidth="2" className="mpre-pulse mpre-pulse--blue-b" />
              <path d="M206 230 H244 L256 242 V258" stroke="#ff8500" strokeWidth="2" className="mpre-pulse mpre-pulse--orange-b" />
              <path d="M160 274 V300" stroke="#ff8500" strokeWidth="2" className="mpre-pulse mpre-pulse--bus" />
            </g>

            {/* ── Central Socket & SMD Gull-Wing Leads ── */}
            <g className="mpre-socket-layer">
              {/* Socket recess contact shadow */}
              <rect x="111" y="186" width="98" height="92" rx="9" fill="#080e1c" fillOpacity="0.72" />
              {/* Perimeter tin-silver metallic leads */}
              {[198, 208, 218, 228, 238, 248, 258].map((y) => (
                <g key={`side-${y}`}>
                  <rect x="108" y={y} width="10" height="3.2" rx="0.8" fill="#b4becd" />
                  <rect x="202" y={y} width="10" height="3.2" rx="0.8" fill="#9aa5b6" />
                </g>
              ))}
              {[128, 138, 148, 158, 168, 178, 188].map((x) => (
                <g key={`tb-${x}`}>
                  <rect x={x} y="180" width="3.2" height="10" rx="0.8" fill="#b4becd" />
                  <rect x={x} y="270" width="3.2" height="10" rx="0.8" fill="#8f9bad" />
                </g>
              ))}
              {/* Interposer substrate */}
              <rect
                x="116"
                y="186"
                width="88"
                height="88"
                rx="7"
                fill="#19253d"
                stroke="#495b7a"
                strokeWidth="1"
              />
              {/* Pin-1 chamfer gold orientation mark */}
              <polygon points="122,192 130,192 122,200" fill="#d39260" />
            </g>

            {/* ── Matte Silicon Die & Brushed Heat Spreader (seats downward) ── */}
            <g className="mpre-die-layer">
              {/* Die side bevel */}
              <rect x="128" y="200" width="64" height="64" rx="5" fill="#0c1426" />
              {/* Top brushed IHS lid */}
              <rect
                x="128"
                y="197"
                width="64"
                height="64"
                rx="5"
                fill={`url(#${ihsGrad})`}
                stroke="#7a88a0"
                strokeWidth="1"
              />
              {/* Machined inner die recess */}
              <rect
                x="138"
                y="207"
                width="44"
                height="44"
                rx="3"
                fill="#141e33"
                stroke="#586780"
                strokeWidth="0.8"
              />
              {/* Subtle die micro-circuit grid (replaces gibberish labels) */}
              <path
                d="M145 219 H175 M145 229 H175 M145 239 H175 M155 214 V244 M165 214 V244"
                stroke="#f7f4ec"
                strokeOpacity="0.14"
                strokeWidth="0.7"
              />
              {/* Dual micro-accent bars matching desktop navy/orange/blue identity */}
              <rect x="148" y="224" width="24" height="3.2" rx="1" fill="#ff8500" />
              <rect x="148" y="230.5" width="16" height="2.4" rx="1" fill="#3b82f6" />
              {/* Corner power indicator dot */}
              <circle className="mpre-die-led" cx="182.5" cy="205.5" r="2.1" fill="#ff8500" />
              {/* Top-left specular chamfer line */}
              <path d="M133 198.2 H187" stroke="#f7f4ec" strokeOpacity="0.34" strokeWidth="0.9" strokeLinecap="round" />
            </g>

