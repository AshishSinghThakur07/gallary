import { useMemo } from 'react';
import { RESONANCE_CONFIG, RESONANCE_IDENTITY } from './resonanceConfig';

/**
 * Instant zero-WebGL isometric dot-wave SVG matching Resonance Field.
 * Supports both dark `framed` and soft warm-ivory `background` variants.
 */
export function ResonanceFieldFallback({
  className,
  variant = 'framed',
}: {
  className?: string;
  variant?: 'framed' | 'background';
}) {
  const isBg = variant === 'background';
  const dots = useMemo(() => {
    const n = isBg ? 18 : 14;
    const half = (n - 1) * 0.5;
    const items: Array<{ cx: number; cy: number; r: number; fill: string; opacity: number }> = [];
    for (let z = 0; z < n; z += 1) {
      for (let x = 0; x < n; x += 1) {
        const dx = x - half;
        const dz = z - half;
        const w =
          0.5 +
          0.26 * Math.sin(dx * 0.45 + dz * 0.34 - 0.9) +
          0.18 * Math.cos(Math.hypot(dx, dz) * 0.52 - 1.2);
        const h = Math.max(0, Math.min(1, w));
        const sx = (isBg ? 860 : 300) + (dx - dz) * (isBg ? 36 : 20);
        const sy = (isBg ? 340 : 278) + (dx + dz) * (isBg ? 16 : 9.8) - h * (isBg ? 84 : 58);
        const fill = isBg
          ? h > 0.72
            ? '#FF8500'
            : h > 0.48
              ? '#C9C0B0'
              : '#DFD8CA'
          : h > 0.72
            ? '#FF8500'
            : h > 0.48
              ? '#F2EEE3'
              : '#4E6280';
        items.push({
          cx: sx,
          cy: sy,
          r: (isBg ? 7.2 : 4.4) + h * (isBg ? 2.4 : 1.4),
          fill,
          opacity: isBg ? 0.38 + h * 0.36 : 0.5 + h * 0.5,
        });
      }
    }
    return items;
  }, [isBg]);

  return (
    <div
      role="img"
      aria-label={RESONANCE_IDENTITY.accessibilityDescription}
      className={className ?? 'relative w-full h-full overflow-hidden select-none'}
      style={{
        background: isBg ? 'transparent' : RESONANCE_CONFIG.palette.studioBg,
      }}
    >
      <svg
        viewBox={isBg ? '0 0 1440 760' : '0 0 600 480'}
        preserveAspectRatio={isBg ? 'xMidYMid slice' : 'xMidYMid meet'}
        className="w-full h-full block"
        aria-hidden="true"
      >
        {dots.map((d, i) => (
          <ellipse
            key={i}
            cx={d.cx}
            cy={d.cy}
            rx={d.r}
            ry={d.r * 0.54}
            fill={d.fill}
            fillOpacity={d.opacity}
          />
        ))}
      </svg>
    </div>
  );
}
