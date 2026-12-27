import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GSAP_EASE } from '@/lib/motion';
import { cn } from '@/lib/cn';

gsap.registerPlugin(useGSAP);

export interface SparklinePoint {
  label: string;
  value: number;
}

export interface AnimatedSparklineProps {
  /** Verified sequential or ordered data points (never fabricate growth curves). */
  data: SparklinePoint[];
  /** Line color tone. */
  tone?: 'navy' | 'orange';
  /** Trigger state controlled by parent timeline. */
  active?: boolean;
  /** Accessible summary label. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Minimal editorial SVG sparkline with progressive stroke draw, staggered
 * data points, baseline, and restrained endpoint highlight.
 */
export function AnimatedSparkline({
  data,
  tone = 'navy',
  active = true,
  ariaLabel,
  className,
}: AnimatedSparklineProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const width = 280;
  const height = 76;
  const padX = 10;
  const padY = 12;

  const geometry = useMemo(() => {
    if (data.length === 0) return { path: '', points: [] as Array<{ x: number; y: number; value: number; label: string }> };
    const values = data.map((d) => d.value);
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const span = maxV - minV;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const points = data.map((d, idx) => {
      const x = data.length === 1 ? width / 2 : padX + (idx / (data.length - 1)) * innerW;
      const y = span === 0 ? height / 2 : padY + (1 - (d.value - minV) / span) * innerH;
      return { x, y, value: d.value, label: d.label };
    });

    const path = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    return { path, points };
  }, [data]);

  const strokeColor = tone === 'orange' ? 'var(--palette-orange)' : 'var(--palette-navy)';

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion || !active) return;

      const line = root.querySelector<SVGPathElement>('[data-spark-line]');
      const dots = root.querySelectorAll<SVGCircleElement>('[data-spark-dot]');
      const endpoint = root.querySelector<SVGCircleElement>('[data-spark-end]');
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.entrance } });

      if (line) {
        const len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(line, { strokeDashoffset: 0, duration: 1.05 }, 0);
      }

      if (dots.length > 0) {
        tl.fromTo(
          dots,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          { scale: 1, opacity: 1, duration: 0.3, stagger: 0.06, clearProps: 'transform,opacity' },
          0.35,
        );
      }

      if (endpoint) {
        tl.fromTo(
          endpoint,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          { scale: 1, opacity: 1, duration: 0.36, clearProps: 'transform,opacity' },
          0.85,
        );
      }
    },
    { scope: rootRef, dependencies: [active, geometry.path, prefersReducedMotion] },
  );

  const last = geometry.points[geometry.points.length - 1];

  return (
    <div ref={rootRef} className={cn('w-full', className)}>
      <span className="sr-only">
        {ariaLabel ?? data.map((d) => `${d.label}: ${d.value}`).join(', ')}
      </span>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
        className="w-full h-auto overflow-visible"
      >
        {/* Subtle baseline */}
        <line
          x1={padX}
          y1={height - 4}
          x2={width - padX}
          y2={height - 4}
          stroke="rgba(16, 27, 53, 0.16)"
          strokeWidth="1"
        />

        {/* Line path */}
        {geometry.path && (
          <path
            data-spark-line
            d={geometry.path}
            stroke={strokeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data point markers */}
        {geometry.points.map((p, idx) => (
          <circle
            key={idx}
            data-spark-dot
            cx={p.x}
            cy={p.y}
            r="2.75"
            fill="var(--palette-ivory)"
            stroke={strokeColor}
            strokeWidth="1.5"
          />
        ))}

        {/* Highlighted endpoint */}
        {last && (
          <circle
            data-spark-end
            cx={last.x}
            cy={last.y}
            r="4.5"
            fill="var(--palette-orange)"
            stroke="var(--palette-navy)"
            strokeWidth="1.25"
          />
        )}
      </svg>
    </div>
  );
}
