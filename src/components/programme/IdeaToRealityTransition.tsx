import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { Container } from '@/components';
import { PROGRAMME_TRANSITION_STEPS } from '@/config/programme';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger);

/**
 * PG-02 Signature Centerpiece — Digital Idea to Physical Reality Transition.
 *
 * Bridges Warm Ivory (Day 01 · Online) into Deep Navy (Day 02 · On Campus):
 * 01. Presentation slide separates
 * 02. Expands into an isometric technical blueprint
 * 03. Construction lines extrude upward in 3D perspective
 * 04. Beveled mechanical prototype modules assemble onto plinth
 * 05. Background resolves cleanly into Deep Navy for Day 02
 *
 * Scroll-scrubbed on desktop when motion is enabled, plus interactive step
 * buttons so visitors on mobile, keyboard, or reduced-motion can inspect every phase.
 */
export function IdeaToRealityTransition({ reducedMotion }: { reducedMotion: boolean }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(reducedMotion ? 0.78 : 0.08);
  const [manualOverride, setManualOverride] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion || manualOverride) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      end: 'bottom 28%',
      scrub: 0.45,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });

    return () => st.kill();
  }, [reducedMotion, manualOverride]);

  const p = Math.max(0, Math.min(1, progress));

  // Derive deterministic phase geometry factors from p in [0..1]
  const slideMorph = Math.min(1, p / 0.3);
  const bpGrid = Math.max(0, Math.min(1, (p - 0.14) / 0.28));
  const extrude = Math.max(0, Math.min(1, (p - 0.34) / 0.34));
  const assemble = Math.max(0, Math.min(1, (p - 0.56) / 0.32));
  const reality = Math.max(0, Math.min(1, (p - 0.76) / 0.24));

  const activeStepIdx = (() => {
    if (p < 0.2) return 0;
    if (p < 0.42) return 1;
    if (p < 0.66) return 2;
    if (p < 0.88) return 3;
    return 4;
  })();
  const activeStep = PROGRAMME_TRANSITION_STEPS[activeStepIdx];

  // Interpolate surface background between Warm Ivory (#F7F4EC) and Deep Navy (#101B35)
  const r = Math.round(247 + (16 - 247) * p);
  const g = Math.round(244 + (27 - 244) * p);
  const b = Math.round(236 + (53 - 236) * p);
  const bgStyle = { backgroundColor: `rgb(${r}, ${g}, ${b})` };
  const isDark = p > 0.52;

  return (
    <div
      ref={sectionRef}
      style={bgStyle}
      aria-label="Digital slide transforming into physical engineering prototype"
      className="relative w-full py-14 sm:py-20 transition-colors duration-300 overflow-x-clip"
    >
      <Container>
        <div className="flex flex-col items-center gap-6 sm:gap-8">
          {/* Header marker */}
          <div className="flex flex-col items-center gap-2 text-center">
            <span
              className={cn(
                'font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em]',
                isDark ? 'text-orange' : 'text-red',
              )}
            >
              THE TRANSFORMATION · DAY 01 → DAY 02
            </span>
            <h3
              className={cn(
                'm-0 font-display font-bold tracking-[-0.03em] text-[clamp(1.6rem,1.25rem+1.4vw,2.45rem)] leading-[1.08]',
                isDark ? 'text-ivory' : 'text-navy',
              )}
            >
              From Digital Blueprint to Physical Prototype
            </h3>
          </div>

          {/* Centerpiece Transformation Graphic */}
          <div
            className={cn(
              'relative w-full max-w-[780px] border p-4 sm:p-6 transition-colors duration-300',
              isDark
                ? 'border-ivory/22 bg-[#0D1629]/80'
                : 'border-navy/20 bg-white/85',
            )}
          >
            <svg viewBox="0 0 640 264" className="w-full h-auto block" role="img" aria-label={activeStep.caption}>
              <defs>
                <linearGradient id="pg02-trans-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF8500" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#FF8500" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Soft projection cone during extrusion */}
              <polygon
                points="170,175 320,40 470,175"
                fill="url(#pg02-trans-glow)"
                opacity={(extrude * (1 - reality * 0.45)).toFixed(3)}
              />

              {/* Left label: Digital Slide */}
              <text
                x="24"
                y="26"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
                fill={isDark ? 'rgba(247,244,236,0.58)' : '#59626E'}
              >
                DAY 01 · DIGITAL SLIDE
              </text>

              {/* Right label: Physical Model */}
              <text
                x="616"
                y="26"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
                textAnchor="end"
                fill={isDark ? '#FF8500' : '#101B35'}
              >
                DAY 02 · PHYSICAL MODEL
              </text>

              {/* Morphing presentation slide -> isometric blueprint deck */}
              <g
                transform={`translate(320 156) scale(${(1 + slideMorph * 0.25).toFixed(3)} ${(1 - slideMorph * 0.42).toFixed(3)}) rotate(${(-slideMorph * 45).toFixed(1)})`}
              >
                <rect
                  x="-110"
                  y="-72"
                  width="220"
                  height="144"
                  rx="2"
                  fill={isDark ? '#14223F' : '#FAF7F0'}
                  stroke={bpGrid > 0.25 ? '#FF8500' : '#101B35'}
                  strokeWidth="2.2"
                />
                {/* Blueprint grid lines appearing */}
                <g opacity={bpGrid.toFixed(3)} stroke={isDark ? 'rgba(247,244,236,0.28)' : 'rgba(16,27,53,0.24)'} strokeWidth="0.9">
                  {[-70, -35, 0, 35, 70].map((gx) => (
                    <line key={`v${gx}`} x1={gx} y1="-72" x2={gx} y2="72" />
                  ))}
                  {[-48, -16, 16, 48].map((gy) => (
                    <line key={`h${gy}`} x1="-110" y1={gy} x2="110" y2={gy} />
                  ))}
                </g>
                {/* Slide text cues fading out as blueprint takes over */}
                <g opacity={(1 - slideMorph * 0.72).toFixed(3)}>
                  <rect x="-86" y="-48" width="84" height="10" fill="#101B35" />
                  <rect x="-86" y="-28" width="140" height="5" fill="#C93632" />
                  <rect x="-86" y="-12" width="120" height="4" fill="rgba(16,27,53,0.35)" />
                  <rect x="-86" y="4" width="102" height="4" fill="rgba(16,27,53,0.28)" />
                </g>
              </g>

              {/* Extruding 3D wireframe construction towers */}
              {[
                { cx: 248, baseY: 160, h: 48 },
                { cx: 320, baseY: 184, h: 86 },
                { cx: 392, baseY: 160, h: 58 },
              ].map((col, idx) => {
                const curH = col.h * extrude;
                return (
                  <g key={idx} opacity={extrude > 0.02 ? '1' : '0'}>
                    {/* Vertical drafting projection lines */}
                    <line x1={col.cx - 26} y1={col.baseY} x2={col.cx - 26} y2={col.baseY - curH} stroke="#FF8500" strokeWidth="1.2" strokeDasharray="3 2" />
                    <line x1={col.cx + 26} y1={col.baseY} x2={col.cx + 26} y2={col.baseY - curH} stroke="#FF8500" strokeWidth="1.2" strokeDasharray="3 2" />
                    <line x1={col.cx} y1={col.baseY + 13} x2={col.cx} y2={col.baseY + 13 - curH} stroke={isDark ? '#F7F4EC' : '#101B35'} strokeWidth="1.1" />

                    {/* Solid beveled miniature engineering modules converging */}
                    <g
                      opacity={assemble.toFixed(3)}
                      transform={`translate(0 ${((1 - assemble) * -18).toFixed(1)})`}
                    >
                      <polygon
                        points={`${col.cx - 26},${col.baseY - curH} ${col.cx},${col.baseY + 13 - curH} ${col.cx},${col.baseY + 13} ${col.cx - 26},${col.baseY}`}
                        fill={idx === 1 ? '#1D305A' : '#162647'}
                        stroke="rgba(247,244,236,0.22)"
                        strokeWidth="0.9"
                      />
                      <polygon
                        points={`${col.cx + 26},${col.baseY - curH} ${col.cx},${col.baseY + 13 - curH} ${col.cx},${col.baseY + 13} ${col.cx + 26},${col.baseY}`}
                        fill={idx === 1 ? '#2A4378' : '#203561'}
                        stroke="rgba(247,244,236,0.22)"
                        strokeWidth="0.9"
                      />
                      <polygon
                        points={`${col.cx - 26},${col.baseY - curH} ${col.cx},${col.baseY - 13 - curH} ${col.cx + 26},${col.baseY - curH} ${col.cx},${col.baseY + 13 - curH}`}
                        fill={idx === 1 ? '#FF8500' : '#F7F4EC'}
                        stroke="#101B35"
                        strokeWidth="0.9"
                      />
                    </g>
                  </g>
                );
              })}

              {/* Center prototype beacon when Reality state resolves */}
              <g opacity={reality.toFixed(3)}>
                <circle cx="320" cy="84" r={10 + reality * 8} fill="#FF8500" opacity="0.28" />
                <circle cx="320" cy="84" r="5" fill="#F7F4EC" stroke="#FF8500" strokeWidth="2.5" />
                <line x1="220" y1="210" x2="420" y2="210" stroke="#FF8500" strokeWidth="1.5" />
              </g>

              {/* Progress readout (cleared cleanly below isometric blueprint tip) */}
              <text
                x="320"
                y="254"
                fontSize="10.5"
                fontFamily="monospace"
                fontWeight="700"
                textAnchor="middle"
                fill={isDark ? '#F7F4EC' : '#101B35'}
              >
                {activeStep.index} / 05 — {activeStep.label.toUpperCase()} ({Math.round(p * 100)}%)
              </text>
            </svg>
          </div>

          {/* Caption */}
          <p
            className={cn(
              'm-0 text-center font-sans text-[0.9375rem] leading-snug max-w-[56ch]',
              isDark ? 'text-ivory/88' : 'text-slate-ink',
            )}
          >
            {activeStep.caption}
          </p>

          {/* Interactive Phase Selector Pills (works on mobile, keyboard, and reduced motion) */}
          <div
            role="group"
            aria-label="Blueprint to reality transformation steps"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {PROGRAMME_TRANSITION_STEPS.map((step, i) => {
              const isAct = i === activeStepIdx;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setManualOverride(true);
                    setProgress(step.progress);
                  }}
                  aria-pressed={isAct}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 border rounded-none font-mono text-[10px] font-semibold uppercase tracking-[0.1em] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
                    isAct
                      ? 'bg-orange border-orange text-navy'
                      : isDark
                        ? 'border-ivory/25 text-ivory/80 hover:border-orange hover:text-orange'
                        : 'border-navy/22 text-navy hover:border-navy hover:bg-white',
                  )}
                >
                  <span>{step.index}</span>
                  <span>{step.label}</span>
                </button>
              );
            })}
            {manualOverride && !reducedMotion && (
              <button
                type="button"
                onClick={() => setManualOverride(false)}
                className={cn(
                  'px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] underline cursor-pointer bg-transparent border-0',
                  isDark ? 'text-ivory/75 hover:text-orange' : 'text-slate-ink hover:text-navy',
                )}
              >
                Sync to scroll
              </button>
            )}
          </div>

          <ArrowDown
            size={18}
            className={cn(isDark ? 'text-orange' : 'text-navy/60')}
            aria-hidden="true"
          />
        </div>
      </Container>
    </div>
  );
}
