import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  ST01_TIMING,
  isReducedMotionActive,
  useCardTimeline,
  type StatVisualHandle,
} from './useStatisticsAnimation';

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const RED = '#C93632';

const COLS = 8;

interface SplitFlapProps {
  value: number;
  microLabel?: string;
  reducedMotion: boolean;
}

/**
 * ST-01 Card 04 — Participating Institutions (24).
 * Dual mechanical split-flap counter paired with a minimalist architectural
 * pavilion facade grid (`8 × 3 = 24` equal arched bays, zero invented names
 * or implied rankings). Supports synchronized hover rewind & replay.
 */
export const InstitutionsSplitFlap = forwardRef<StatVisualHandle, SplitFlapProps>(
  function InstitutionsSplitFlap({ value, microLabel, reducedMotion }, ref) {
    const tensTopRef = useRef<HTMLSpanElement>(null);
    const tensBotRef = useRef<HTMLSpanElement>(null);
    const onesTopRef = useRef<HTMLSpanElement>(null);
    const onesBotRef = useRef<HTMLSpanElement>(null);
    const flapOverlayTensRef = useRef<HTMLSpanElement>(null);
    const flapOverlayOnesRef = useRef<HTMLSpanElement>(null);
    const bayRefs = useRef<(SVGRectElement | null)[]>([]);
    const archRefs = useRef<(SVGPathElement | null)[]>([]);
    const lastDigitRef = useRef<{ t: string; o: string }>({ t: '0', o: '0' });
    const { progressRef, setState, kill, runCycle } = useCardTimeline();

    const bays = useMemo(
      () =>
        Array.from({ length: value }, (_, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          // Subtle central pavilion entrance rhythm: 4 left + 4 right with narrow courtyard gap
          const gap = col >= 4 ? 8 : 0;
          const x = 14 + col * 20 + gap;
          const y = 24 + row * 22;
          return { i, col, row, x, y };
        }),
      [value],
    );

    const pulseFlap = (el: HTMLSpanElement | null) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { scaleY: 1, opacity: 0.9 },
        { scaleY: 0, opacity: 0.2, duration: 0.08, ease: 'power1.in', overwrite: 'auto' },
      );
    };

    const setDigits = (n: number, animateFlap: boolean) => {
      const clamped = Math.max(0, Math.min(99, Math.round(n)));
      const str = String(clamped).padStart(2, '0');
      const [t, o] = [str[0], str[1]];

      if (tensTopRef.current) tensTopRef.current.textContent = t;
      if (tensBotRef.current) tensBotRef.current.textContent = t;
      if (onesTopRef.current) onesTopRef.current.textContent = o;
      if (onesBotRef.current) onesBotRef.current.textContent = o;

      if (animateFlap) {
        if (t !== lastDigitRef.current.t) pulseFlap(flapOverlayTensRef.current);
        if (o !== lastDigitRef.current.o) pulseFlap(flapOverlayOnesRef.current);
      }
      lastDigitRef.current = { t, o };
    };

    const applyProgress = (p: number, animateFlap = false) => {
      const c = Math.max(0, Math.min(1, p));
      progressRef.current = c;

      const litFloat = c * value;
      const litCount = Math.round(litFloat);
      setDigits(litCount, animateFlap);

      bays.forEach((b, i) => {
        const rect = bayRefs.current[i];
        const arch = archRefs.current[i];
        if (!rect || !arch) return;
        const active = i < litCount;
        const isCursor = animateFlap && i === litCount - 1 && c < 0.99;

        rect.setAttribute(
          'fill',
          isCursor ? ORANGE : active ? (b.col < 4 ? NAVY : RED) : '#ECE7DC',
        );
        rect.setAttribute('opacity', active ? '1' : '0.45');
        arch.setAttribute('stroke', active ? '#F7F4EC' : 'rgba(16,27,53,0.28)');
        arch.setAttribute('opacity', active ? '0.9' : '0.6');
      });
    };

    const applyExactFinal = () => {
      progressRef.current = 1;
      setDigits(value, false);
      if (flapOverlayTensRef.current) gsap.set(flapOverlayTensRef.current, { opacity: 0, scaleY: 1 });
      if (flapOverlayOnesRef.current) gsap.set(flapOverlayOnesRef.current, { opacity: 0, scaleY: 1 });
      bays.forEach((b, i) => {
        const rect = bayRefs.current[i];
        const arch = archRefs.current[i];
        if (!rect || !arch) return;
        rect.setAttribute('fill', b.col < 4 ? NAVY : RED);
        rect.setAttribute('opacity', '1');
        arch.setAttribute('stroke', '#F7F4EC');
        arch.setAttribute('opacity', '0.88');
      });
    };

    useEffect(() => {
      applyExactFinal();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    useImperativeHandle(ref, () => ({
      reveal() {
        if (isReducedMotionActive(reducedMotion)) {
          kill();
          applyExactFinal();
          setState('COMPLETE');
          return;
        }
        runCycle((_, __, done) => {
          const proxy = { p: 0 };
          applyProgress(0, false);
          return gsap.timeline({ onComplete: done }).to(proxy, {
            p: 1,
            duration: ST01_TIMING.classesForwardSec,
            ease: 'power2.out',
            onUpdate: () => applyProgress(proxy.p, true),
            onComplete: applyExactFinal,
          });
        }, 'reveal');
      },
      rewindAndReplay() {
        if (isReducedMotionActive(reducedMotion)) {
          kill();
          applyExactFinal();
          setState('COMPLETE');
          return;
        }
        runCycle((startRatio, _, done) => {
          const proxy = { p: startRatio };
          return gsap
            .timeline({ onComplete: done })
            .to(proxy, {
              p: 0,
              duration: ST01_TIMING.classesRewindSec,
              ease: 'power2.in',
              onUpdate: () => applyProgress(proxy.p, false),
            })
            .to({}, { duration: ST01_TIMING.pauseSec })
            .call(() => setState('REPLAYING'))
            .to(proxy, {
              p: 1,
              duration: ST01_TIMING.classesForwardSec,
              ease: 'power2.out',
              onUpdate: () => applyProgress(proxy.p, true),
              onComplete: applyExactFinal,
            });
        }, 'rewind');
      },
      settle() {
        kill();
        applyExactFinal();
        setState('COMPLETE');
      },
    }));

    const renderDigitDrum = (
      topRef: React.RefObject<HTMLSpanElement | null>,
      botRef: React.RefObject<HTMLSpanElement | null>,
      overlayRef: React.RefObject<HTMLSpanElement | null>,
      initial: string,
      keyLabel: string,
    ) => (
      <div
        key={keyLabel}
        className="relative w-[42px] sm:w-[48px] h-[58px] sm:h-[68px] rounded-[3px] bg-[#101B35] border border-navy/80 shadow-[0_3px_10px_rgba(16,27,53,0.18),inset_0_1px_0_rgba(255,255,255,0.14)] overflow-hidden flex flex-col"
      >
        {/* Top half */}
        <span className="relative h-1/2 overflow-hidden flex items-end justify-center bg-gradient-to-b from-[#1D2D52] to-[#111D38] border-b border-black/35">
          <span
            ref={topRef}
            className="font-display font-bold type-tabular text-ivory text-[2.2rem] sm:text-[2.6rem] leading-none translate-y-[50%]"
          >
            {initial}
          </span>
        </span>
        {/* Bottom half */}
        <span className="relative h-1/2 overflow-hidden flex items-start justify-center bg-gradient-to-b from-[#0E1830] to-[#152445]">
          <span
            ref={botRef}
            className="font-display font-bold type-tabular text-ivory/95 text-[2.2rem] sm:text-[2.6rem] leading-none -translate-y-[50%]"
          >
            {initial}
          </span>
        </span>
        {/* Mechanical hinge overlay flash */}
        <span
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[#25365B] origin-bottom opacity-0"
        />
        {/* Side hinge pins & hairline center gap */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-black/55" />
        <span aria-hidden="true" className="pointer-events-none absolute left-[2px] top-1/2 -translate-y-1/2 w-[3px] h-[5px] rounded-[1px] bg-[#B8C0CA]/65" />
        <span aria-hidden="true" className="pointer-events-none absolute right-[2px] top-1/2 -translate-y-1/2 w-[3px] h-[5px] rounded-[1px] bg-[#B8C0CA]/65" />
      </div>
    );

    const strFinal = String(value).padStart(2, '0');

    return (
      <div
        aria-hidden="true"
        className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 select-none py-1"
      >
        {/* Left: Machined Split-Flap Mechanical Counter */}
        <div className="flex flex-col items-center sm:items-start gap-2 shrink-0">
          <div className="relative inline-flex items-center gap-1.5 p-1.5 rounded-[4px] bg-[#E8E2D5] border border-navy/15 shadow-[inset_0_1px_2px_rgba(16,27,53,0.1)]">
            {renderDigitDrum(tensTopRef, tensBotRef, flapOverlayTensRef, strFinal[0], 'tens')}
            {renderDigitDrum(onesTopRef, onesBotRef, flapOverlayOnesRef, strFinal[1], 'ones')}
            <span
              aria-hidden="true"
              className="absolute -right-[2px] top-2.5 bottom-2.5 w-[2.5px] rounded-full bg-orange"
            />
          </div>
          <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink leading-tight">
            {microLabel ?? 'PARTICIPATING INSTITUTIONS'}
          </span>
        </div>

        {/* Right: Minimalist Architectural Pavilion Facade (8 x 3 = 24 equal bays) */}
        <div className="flex-1 w-full max-w-[260px] flex flex-col gap-1.5">
          <svg viewBox="0 0 192 98" className="w-full h-auto block">
            {/* Drafting backdrop & hairline cornice */}
            <rect x="6" y="16" width="180" height="74" rx="2" fill="#F4F0E7" stroke="rgba(16,27,53,0.16)" strokeWidth="0.9" />
            {/* Clean triangular pediment cornice hint */}
            <polygon points="4,16 96,4 188,16" fill="#E8E2D5" stroke="rgba(16,27,53,0.22)" strokeWidth="0.9" />
            <line x1="22" y1="16" x2="170" y2="16" stroke={ORANGE} strokeWidth="1.2" opacity="0.7" />

            {/* Subtle central courtyard axis */}
            <line x1="96" y1="20" x2="96" y2="88" stroke="rgba(16,27,53,0.14)" strokeWidth="0.8" strokeDasharray="2 2" />

            {/* 24 equal arched institutional bays */}
            {bays.map((b, i) => (
              <g key={b.i}>
                <rect
                  ref={(el) => {
                    bayRefs.current[i] = el;
                  }}
                  x={b.x}
                  y={b.y}
                  width="16"
                  height="17"
                  rx="2"
                  fill={b.col < 4 ? NAVY : RED}
                />
                {/* Crisp architectural window arch inset */}
                <path
                  ref={(el) => {
                    archRefs.current[i] = el;
                  }}
                  d={`M${b.x + 4} ${b.y + 13} V${b.y + 7.5} A4 4 0 0 1 ${b.x + 12} ${b.y + 7.5} V${b.y + 13}`}
                  fill="none"
                  stroke="#F7F4EC"
                  strokeWidth="1.15"
                  opacity="0.88"
                />
              </g>
            ))}

            {/* Ground plinth baseline */}
            <rect x="2" y="88" width="188" height="5" rx="1" fill="#D5CEC0" />
            <line x1="2" y1="93" x2="190" y2="93" stroke={NAVY} strokeWidth="1" opacity="0.35" />
          </svg>

          <div className="flex items-center justify-between px-0.5 font-mono text-[9px] uppercase tracking-[0.09em] text-slate-ink/85">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-navy" />
              <span className="w-1.5 h-1.5 rounded-[1px] bg-red" />
              <span>Equal-weight registry</span>
            </span>
            <span className="type-tabular">8×3 · {value}</span>
          </div>
        </div>
      </div>
    );
  },
);
