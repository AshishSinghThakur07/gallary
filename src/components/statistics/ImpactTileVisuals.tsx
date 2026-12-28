import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';

export interface TileVisualHandle {
  play: () => void;
  settle: () => void;
}

const NAVY = '#101B35';
const ORANGE = '#FF8500';
const RED = '#C93632';
const MUTED = 'rgba(16, 27, 53, 0.14)';
const FAINT = 'rgba(16, 27, 53, 0.08)';

/**
 * Tile 01 — Precision Semicircular Arc Gauge / Analog Meter + Digital Readout (148).
 * Sweeps the graduated orange indicator arc and red/navy needle cleanly from 0 -> 148.
 */
export const CompactSegmentReadout = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactSegmentReadout({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const radius = 50;
  const semiCircumference = Math.PI * radius; // exact half-circle arc length
  const fillRatio = 0.82; // crisp visual instrument reading near upper band
  const finalOffset = semiCircumference * (1 - fillRatio);
  const startAngle = -90;
  const finalAngle = -90 + fillRatio * 180;

  const ticks = useMemo(
    () =>
      Array.from({ length: 19 }, (_, i) => {
        const deg = -180 + i * 10;
        const rad = (deg * Math.PI) / 180;
        const isMajor = i % 3 === 0;
        const rIn = isMajor ? 39 : 43;
        const rOut = 47;
        return {
          x1: 64 + Math.cos(rad) * rIn,
          y1: 64 + Math.sin(rad) * rIn,
          x2: 64 + Math.cos(rad) * rOut,
          y2: 64 + Math.sin(rad) * rOut,
          isMajor,
        };
      }),
    [],
  );

  const settleVisuals = () => {
    if (numRef.current) numRef.current.textContent = String(Math.round(value));
    if (arcRef.current) arcRef.current.setAttribute('stroke-dashoffset', String(finalOffset));
    if (needleRef.current) {
      gsap.set(needleRef.current, { rotation: finalAngle, svgOrigin: '64 64' });
    }
  };

  useEffect(() => {
    settleVisuals();
    return () => {
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useImperativeHandle(ref, () => ({
    play() {
      if (reducedMotion) return;
      tlRef.current?.kill();
      const proxy = { n: 0, ratio: 0 };
      const tl = gsap.timeline();

      tl.to(proxy, {
        n: value,
        ratio: fillRatio,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: () => {
          if (numRef.current) numRef.current.textContent = String(Math.round(proxy.n));
          if (arcRef.current) {
            arcRef.current.setAttribute(
              'stroke-dashoffset',
              String(semiCircumference * (1 - proxy.ratio)),
            );
          }
          if (needleRef.current) {
            needleRef.current.setAttribute(
              'transform',
              `rotate(${startAngle + proxy.ratio * 180} 64 64)`,
            );
          }
        },
        onComplete: settleVisuals,
      });

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  return (
    <div aria-hidden="true" className="flex items-center justify-between gap-4 w-full select-none">
      <svg viewBox="0 0 128 74" className="w-[126px] sm:w-[138px] h-auto shrink-0 overflow-visible">
        {/* Track arc */}
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={FAINT}
          strokeWidth="7"
          strokeDasharray={`${semiCircumference} ${semiCircumference}`}
          transform="rotate(-180 64 64)"
        />
        {/* Active sweeping orange meter arc */}
        <circle
          ref={arcRef}
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={ORANGE}
          strokeWidth="7"
          strokeLinecap="butt"
          strokeDasharray={`${semiCircumference} ${semiCircumference}`}
          strokeDashoffset={finalOffset}
          transform="rotate(-180 64 64)"
        />
        {/* Precision graduated instrument ticks */}
        {ticks.map((tk, i) => (
          <line
            key={i}
            x1={tk.x1}
            y1={tk.y1}
            x2={tk.x2}
            y2={tk.y2}
            stroke={tk.isMajor ? NAVY : 'rgba(16,27,53,0.34)'}
            strokeWidth={tk.isMajor ? 1.5 : 1}
          />
        ))}
        {/* Precision needle pivoting around (64,64) */}
        <g ref={needleRef} transform={`rotate(${finalAngle} 64 64)`}>
          <line x1="64" y1="64" x2="64" y2="23" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <circle cx="64" cy="64" r="4.5" fill={NAVY} />
        <circle cx="64" cy="64" r="2" fill="#F7F4EC" />
        {/* Baseline scale ends */}
        <text x="12" y="73" fontSize="6.5" fontWeight="600" fill="#59626E" textAnchor="middle">
          0
        </text>
        <text x="116" y="73" fontSize="6.5" fontWeight="600" fill="#59626E" textAnchor="middle">
          180
        </text>
      </svg>

      <div className="flex flex-col items-end gap-1 min-w-0">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.25rem,1.9rem+1.1vw,3.15rem)]"
        >
          {Math.round(value)}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right leading-tight">
          {microLabel}
        </span>
      </div>
    </div>
  );
});

const REEL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Tile 02 — Mechanical Odometer + Cumulative Growth Area Sparkline Graph (320).
 */
export const CompactOdometer = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactOdometer({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const linePathRef = useRef<SVGPathElement>(null);
  const areaRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const chars = useMemo(() => String(Math.round(value)).split(''), [value]);
  const wheel = useMemo(() => [...REEL_DIGITS, ...REEL_DIGITS], []);
  const getPct = (digit: number, cycle = 0) => -(((cycle * 10 + digit) / wheel.length) * 100);

  const sparkPath = 'M 2 44 C 24 42, 36 33, 56 34 C 76 35, 88 22, 112 20 C 132 18, 144 9, 162 6';
  const areaPath = `${sparkPath} L 162 50 L 2 50 Z`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
    cols.forEach((col, i) => {
      const target = Number(chars[i] ?? '0');
      gsap.set(col, { yPercent: getPct(target, 0) });
    });
    if (linePathRef.current) {
      const len = linePathRef.current.getTotalLength();
      gsap.set(linePathRef.current, { strokeDasharray: len, strokeDashoffset: 0 });
    }
    return () => {
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chars, reducedMotion]);

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
      const tl = gsap.timeline();

      cols.forEach((col, i) => {
        const target = Number(chars[i] ?? '0');
        tl.fromTo(
          col,
          { yPercent: getPct(target, 0) },
          { yPercent: getPct(target, 1), duration: 0.72 + i * 0.08, ease: 'power3.out' },
          i * 0.05,
        );
      });

      if (linePathRef.current) {
        const len = linePathRef.current.getTotalLength();
        tl.fromTo(
          linePathRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.85, ease: 'power2.out' },
          0.04,
        );
      }
      if (areaRef.current) {
        tl.fromTo(areaRef.current, { opacity: 0 }, { opacity: 1, duration: 0.65, ease: 'power1.out' }, 0.22);
      }
      if (dotRef.current) {
        tl.fromTo(dotRef.current, { scale: 0, svgOrigin: '162 6' }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0.75);
      }

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      const cols = root.querySelectorAll<HTMLSpanElement>('[data-roll-col]');
      cols.forEach((col, i) => {
        gsap.set(col, { yPercent: getPct(Number(chars[i] ?? '0'), 0) });
      });
      if (linePathRef.current) gsap.set(linePathRef.current, { strokeDashoffset: 0 });
      if (areaRef.current) gsap.set(areaRef.current, { opacity: 1 });
      if (dotRef.current) gsap.set(dotRef.current, { scale: 1 });
    },
  }));

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-col gap-2 w-full select-none">
      <div className="flex items-baseline justify-between gap-2">
        <div className="inline-flex items-baseline font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.25rem,1.9rem+1.1vw,3.15rem)]">
          {chars.map((ch, idx) =>
            reducedMotion ? (
              <span key={idx} className="inline-block w-[0.64em] text-center">
                {ch}
              </span>
            ) : (
              <span key={idx} className="relative inline-block overflow-hidden h-[1.04em] w-[0.64em] align-bottom">
                <span data-roll-col className="flex flex-col will-change-transform">
                  {wheel.map((n, wi) => (
                    <span key={wi} className="flex items-center justify-center shrink-0 h-[1.04em]">
                      {n}
                    </span>
                  ))}
                </span>
              </span>
            ),
          )}
        </div>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right">
          {microLabel}
        </span>
      </div>

      {/* Area Sparkline Growth Graph */}
      <svg viewBox="0 0 168 54" className="w-full h-[46px] overflow-visible">
        <defs>
          <linearGradient id="impact-spark-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ORANGE} stopOpacity="0.28" />
            <stop offset="100%" stopColor={ORANGE} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Subtle horizontal calibration gridlines */}
        {[14, 32, 50].map((gy) => (
          <line key={gy} x1="0" y1={gy} x2="168" y2={gy} stroke={MUTED} strokeWidth="0.75" strokeDasharray={gy === 50 ? undefined : '2 3'} />
        ))}
        <path ref={areaRef} d={areaPath} fill="url(#impact-spark-grad)" />
        <path ref={linePathRef} d={sparkPath} fill="none" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
        {/* Data tick markers along line */}
        <circle cx="56" cy="34" r="2.2" fill={NAVY} />
        <circle cx="112" cy="20" r="2.2" fill={NAVY} />
        <circle ref={dotRef} cx="162" cy="6" r="4" fill={ORANGE} stroke="#F7F4EC" strokeWidth="1.5" />
      </svg>
    </div>
  );
});

/**
 * Tile 03 — 7-Axis Radial Polar Radar Chart (07 Engineering Disciplines).
 */
export const CompactZoneSegments = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactZoneSegments({ value, microLabel, reducedMotion }, ref) {
  const numRef = useRef<HTMLSpanElement>(null);
  const polyRef = useRef<SVGPolygonElement>(null);
  const nodeRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const total = Math.max(3, value);

  const cx = 48;
  const cy = 48;
  const maxR = 36;

  const spokes = useMemo(
    () =>
      Array.from({ length: total }, (_, i) => {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / total;
        const theme = EXHIBITION_THEMES[i];
        return {
          idx: i,
          x: cx + Math.cos(ang) * maxR,
          y: cy + Math.sin(ang) * maxR,
          lx: cx + Math.cos(ang) * (maxR + 8.5),
          ly: cy + Math.sin(ang) * (maxR + 8.5),
          vx: cx + Math.cos(ang) * (maxR * 0.84),
          vy: cy + Math.sin(ang) * (maxR * 0.84),
          label: theme ? theme.code : String(i + 1).padStart(2, '0'),
        };
      }),
    [total],
  );

  const finalPoints = useMemo(
    () => spokes.map((s) => `${s.vx.toFixed(1)},${s.vy.toFixed(1)}`).join(' '),
    [spokes],
  );

  const settleVisuals = () => {
    if (numRef.current) numRef.current.textContent = String(total).padStart(2, '0');
    if (polyRef.current) gsap.set(polyRef.current, { scale: 1, opacity: 1, svgOrigin: `${cx} ${cy}` });
    nodeRefs.current.forEach((c) => {
      if (c) gsap.set(c, { scale: 1, opacity: 1 });
    });
  };

  useEffect(() => {
    settleVisuals();
    return () => {
      tlRef.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  useImperativeHandle(ref, () => ({
    play() {
      if (reducedMotion) return;
      tlRef.current?.kill();
      const tl = gsap.timeline();
      if (polyRef.current) {
        tl.fromTo(
          polyRef.current,
          { scale: 0.15, opacity: 0.25, svgOrigin: `${cx} ${cy}` },
          { scale: 1, opacity: 1, duration: 0.72, ease: 'power3.out' },
          0,
        );
      }
      nodeRefs.current.forEach((c, idx) => {
        if (!c) return;
        const s = spokes[idx];
        tl.fromTo(
          c,
          { scale: 0, opacity: 0, svgOrigin: `${s.vx} ${s.vy}` },
          {
            scale: 1,
            opacity: 1,
            duration: 0.2,
            ease: 'back.out(2)',
            onStart: () => {
              if (numRef.current) numRef.current.textContent = String(idx + 1).padStart(2, '0');
            },
          },
          0.08 + idx * 0.08,
        );
      });
      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  return (
    <div aria-hidden="true" className="flex items-center justify-between gap-3 w-full select-none">
      <svg viewBox="0 0 96 96" className="w-[86px] sm:w-[94px] h-[86px] sm:h-[94px] shrink-0 overflow-visible">
        {/* Concentric calibration rings */}
        {[12, 24, 36].map((r) => (
          <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={MUTED} strokeWidth="0.75" />
        ))}
        {/* 7 Engineering discipline radial axes */}
        {spokes.map((s) => (
          <g key={s.idx}>
            <line x1={cx} y1={cy} x2={s.x} y2={s.y} stroke={FAINT} strokeWidth="1" />
            <text
              x={s.lx}
              y={s.ly + 2}
              fontSize="5.8"
              fontWeight="700"
              fill={s.idx === total - 1 ? ORANGE : '#59626E'}
              textAnchor="middle"
            >
              {s.label}
            </text>
          </g>
        ))}
        {/* Balanced heptagon radar area */}
        <polygon
          ref={polyRef}
          points={finalPoints}
          fill="rgba(255, 133, 0, 0.16)"
          stroke={NAVY}
          strokeWidth="1.5"
        />
        {/* Vertex nodes */}
        {spokes.map((s, i) => (
          <circle
            key={s.idx}
            ref={(el) => { nodeRefs.current[i] = el; }}
            cx={s.vx}
            cy={s.vy}
            r={i === total - 1 ? 3.4 : 2.5}
            fill={i === total - 1 ? ORANGE : NAVY}
          />
        ))}
        <circle cx={cx} cy={cy} r="1.8" fill={RED} />
      </svg>

      <div className="flex flex-col items-end gap-1 min-w-0">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.25rem,1.9rem+1.1vw,3.15rem)]"
        >
          {String(total).padStart(2, '0')}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink text-right leading-tight">
          {microLabel}
        </span>
      </div>
    </div>
  );
});

/**
 * Tile 04 — Split-Flap Counter + Literal 6×4 Calibrated Dot-Matrix Waffle Chart (24 Classes).
 */
export const CompactFlipCounter = forwardRef<
  TileVisualHandle,
  { value: number; microLabel?: string; reducedMotion: boolean }
>(function CompactFlipCounter({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const count = Math.max(1, Math.round(value));
  const digits = useMemo(() => String(count).padStart(2, '0').split(''), [count]);

  const settleVisuals = () => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLSpanElement>('[data-flip-char]').forEach((c, i) => {
      c.textContent = digits[i] ?? '0';
      gsap.set(c.parentElement, { rotationX: 0 });
    });
    root.querySelectorAll<HTMLSpanElement>('[data-dot-cell]').forEach((d, idx) => {
      d.style.backgroundColor = idx >= count - 3 ? ORANGE : NAVY;
      d.style.transform = 'scale(1)';
    });
  };

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const cards = root.querySelectorAll<HTMLDivElement>('[data-flip-card]');
      const chars = root.querySelectorAll<HTMLSpanElement>('[data-flip-char]');
      const dots = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-dot-cell]'));
      const tl = gsap.timeline();

      cards.forEach((card, idx) => {
        const ch = chars[idx];
        const finalDigit = Number(digits[idx] ?? '0');
        const tempDigit = (finalDigit + 7) % 10;
        const delay = idx * 0.12;
        tl.to(card, {
          rotationX: -85,
          duration: 0.16,
          ease: 'power2.in',
          onComplete: () => { if (ch) ch.textContent = String(tempDigit); },
        }, delay)
          .to(card, { rotationX: 0, duration: 0.2, ease: 'power2.out' })
          .to(card, {
            rotationX: -85,
            duration: 0.15,
            ease: 'power2.in',
            onComplete: () => { if (ch) ch.textContent = String(finalDigit); },
          })
          .to(card, { rotationX: 0, duration: 0.24, ease: 'power3.out' });
      });

      dots.forEach((d) => {
        d.style.backgroundColor = FAINT;
        d.style.transform = 'scale(0.5)';
      });
      dots.forEach((d, idx) => {
        tl.to(
          d,
          {
            backgroundColor: idx >= count - 3 ? ORANGE : NAVY,
            scale: 1,
            duration: 0.16,
            ease: 'power2.out',
          },
          0.04 + idx * 0.025,
        );
      });

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  return (
    <div ref={rootRef} aria-hidden="true" className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-5 w-full select-none">
      {/* Split-flap digits */}
      <div className="flex flex-col items-start gap-2">
        <div className="inline-flex items-center gap-1.5" style={{ perspective: '420px' }}>
          {digits.map((d, idx) => (
            <div
              key={idx}
              data-flip-card
              className="relative flex items-center justify-center w-[2.85rem] h-[3.6rem] sm:w-[3.25rem] sm:h-[4.05rem] bg-ivory border border-navy/25 rounded-[2px] will-change-transform"
            >
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-navy/12" />
              <span
                data-flip-char
                className="font-display font-bold type-tabular text-navy leading-none text-[clamp(2rem,1.6rem+1.1vw,2.75rem)]"
              >
                {d}
              </span>
            </div>
          ))}
        </div>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink">
          {microLabel}
        </span>
      </div>

      {/* 8×3 = 24 Calibrated Dot-Matrix Waffle Grid */}
      <div className="flex flex-col items-end gap-1.5 flex-1 max-w-[210px]">
        <div className="grid grid-cols-8 gap-2 w-full">
          {Array.from({ length: count }, (_, idx) => (
            <span
              key={idx}
              data-dot-cell
              className="block w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full"
              style={{ backgroundColor: idx >= count - 3 ? ORANGE : NAVY }}
            />
          ))}
        </div>
        <span className="font-sans text-[0.625rem] font-medium text-slate-ink tracking-[0.04em]">
          {count} cohort nodes (8 × 3 grid)
        </span>
      </div>
    </div>
  );
});

/**
 * Tile 05 — 7-Zone Column Bar Distribution Graph w/ Axis Ticks & Orange Peak Caps (42 Stalls).
 */
export const CompactSegmentedBar = forwardRef<
  TileVisualHandle,
  { value: number; perSegment?: number; microLabel?: string; reducedMotion: boolean }
>(function CompactSegmentedBar({ value, microLabel, reducedMotion }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const zones = EXHIBITION_THEMES.slice(0, 7);
  // Balanced conceptual visual heights summing directly to verified total (42 stalls across 7 zones = 6 each)
  const bars = useMemo(
    () =>
      zones.map((z, idx) => ({
        code: z.code,
        count: Math.round(value / 7),
        // Mild visual rhythm using scale ticks? Keep strictly equal height = honest 6 stalls per zone!
        heightPct: 78,
        highlight: idx === 1 || idx === 6,
      })),
    [zones, value],
  );

  const settleVisuals = () => {
    const root = rootRef.current;
    if (!root) return;
    if (numRef.current) numRef.current.textContent = String(Math.round(value));
    root.querySelectorAll<HTMLDivElement>('[data-bar-fill]').forEach((b) => {
      gsap.set(b, { scaleY: 1 });
    });
  };

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  useImperativeHandle(ref, () => ({
    play() {
      const root = rootRef.current;
      if (!root || reducedMotion) return;
      tlRef.current?.kill();
      const fills = Array.from(root.querySelectorAll<HTMLDivElement>('[data-bar-fill]'));
      const tl = gsap.timeline();
      const proxy = { n: 0 };

      tl.to(proxy, {
        n: value,
        duration: 0.78,
        ease: 'power2.out',
        onUpdate: () => {
          if (numRef.current) numRef.current.textContent = String(Math.round(proxy.n));
        },
        onComplete: () => {
          if (numRef.current) numRef.current.textContent = String(Math.round(value));
        },
      }, 0.04);

      fills.forEach((f, idx) => {
        tl.fromTo(
          f,
          { scaleY: 0 },
          { scaleY: 1, duration: 0.55, ease: 'power3.out' },
          0.04 + idx * 0.06,
        );
      });

      tlRef.current = tl;
    },
    settle() {
      tlRef.current?.kill();
      settleVisuals();
    },
  }));

  return (
    <div ref={rootRef} aria-hidden="true" className="flex items-end justify-between gap-4 w-full select-none">
      {/* Left primary figure */}
      <div className="flex flex-col items-start gap-1 shrink-0">
        <span
          ref={numRef}
          className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.04em] text-[clamp(2.25rem,1.9rem+1.1vw,3.15rem)]"
        >
          {Math.round(value)}
        </span>
        <span className="type-label text-[0.5625rem] tracking-[0.12em] text-slate-ink leading-tight">
          {microLabel}
        </span>
      </div>

      {/* Right calibrated column bar graph (Z01..Z07) */}
      <div className="flex-1 max-w-[260px] flex flex-col gap-1">
        <div className="relative h-[58px] flex items-end gap-2 border-b border-l border-navy/25 pl-2 pb-0">
          {/* Dashed reference baseline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[22%] border-t border-dashed border-navy/20"
          />
          {bars.map((b) => (
            <div key={b.code} className="relative flex-1 h-full flex items-end">
              <div
                data-bar-fill
                className="w-full origin-bottom flex flex-col"
                style={{ height: `${b.heightPct}%` }}
              >
                <span
                  className="block w-full h-[4px] shrink-0"
                  style={{ backgroundColor: ORANGE }}
                />
                <span
                  className="block w-full flex-1"
                  style={{ backgroundColor: b.highlight ? NAVY : 'rgba(16,27,53,0.78)' }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 pl-2">
          {bars.map((b) => (
            <span
              key={b.code}
              className="flex-1 text-center font-sans text-[0.5625rem] font-semibold type-tabular text-slate-ink"
            >
              Z{b.code}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});
