import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import gsap from 'gsap';
import type { StatVisualHandle } from './st01/useStatisticsAnimation';

interface ReportPlanProps {
  ref: Ref<StatVisualHandle>;
  value: number;
  seats: boolean;
  reducedMotion: boolean;
}

/** One institution building or exhibit booth per record. The aisle separates the two banks of marks. */
export function ReportPlan({ ref, value, seats, reducedMotion }: ReportPlanProps) {
  const plan = useRef<SVGSVGElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const columns = seats ? 6 : 7;
  const rows = Math.ceil(value / columns);
  const cell = seats ? 26 : 21;

  useEffect(() => () => { animation.current?.kill(); }, []);
  useImperativeHandle(ref, () => {
    const marks = () => Array.from(plan.current?.querySelectorAll('[data-mark]') ?? []);
    const settle = () => {
      animation.current?.kill();
      gsap.set(marks(), { opacity: 1, y: 0 });
    };
    const run = (rewind: boolean) => {
      if (reducedMotion) return settle();
      animation.current?.kill();
      const cells = marks();
      const tl = gsap.timeline();
      if (rewind) tl.to([...cells].reverse(), { opacity: .12, duration: .12, stagger: { amount: .2 } });
      tl.fromTo(cells, { opacity: .12, y: 5 }, { y: 0, opacity: 1, duration: .24, stagger: { amount: .8 }, immediateRender: !rewind });
      animation.current = tl;
    };
    return { reveal: () => run(false), rewindAndReplay: () => run(true), settle };
  }, [reducedMotion]);

  return (
    <div aria-hidden className="w-full flex items-center justify-center gap-5 sm:gap-9">
      <strong className="font-display type-tabular text-[clamp(2.75rem,5vw,5rem)] tracking-tight leading-none">{value}</strong>
      <svg ref={plan} className="w-3/5 max-w-[230px] h-32" viewBox={'-5 -8 ' + (columns*cell + 20) + ' ' + (rows*cell + 16)}>
        {Array.from({ length: value }, (_, i) => {
          const col = i % columns;
          const row = Math.floor(i / columns);
          const x = cell * col + (col >= 3 ? 10 : 0);
          return (
            <g key={i} transform={'translate(' + x + ' ' + (row * cell) + ')'}>
              <g data-mark={seats ? 'institution' : 'stall'} fill={col < 3 ? '#101b35' : '#c93632'}>
                {seats ? (
                  <>
                    <path d="M10 0L0 6h20Z" />
                    <rect x="2" y="7" width="16" height="10" />
                    <rect x="5" y="9" width="2" height="5" fill="#f7f4ec" />
                    <rect x="9" y="9" width="2" height="5" fill="#f7f4ec" />
                    <rect x="13" y="9" width="2" height="5" fill="#f7f4ec" />
                    <rect x="0" y="17" width="20" height="2" />
                  </>
                ) : (
                  <>
                    <path d="M0 1h17v17H0Z" />
                    <path d="M3 14h11" stroke="#ffb451" strokeWidth="3" />
                  </>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
