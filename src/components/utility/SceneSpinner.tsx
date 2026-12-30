import { cn } from '@/lib/cn';
import './sceneSpinner.css';

export type SceneDisciplineId =
  | 'computing-ai'
  | 'robotics-mechatronics'
  | 'mechanical-engineering'
  | 'electronics-communication'
  | 'civil-engineering'
  | 'biotechnology-healthcare'
  | 'energy-sustainability'
  | 'architectural'
  | 'ecosystem';

export interface SceneSpinnerProps {
  discipline?: SceneDisciplineId;
  label?: string;
  surface?: 'navy' | 'transparent';
  size?: 'sm' | 'md';
  className?: string;
}

const IVORY = '#F7F4EC';
const IVORY_MUTED = 'rgba(247, 244, 236, 0.34)';
const IVORY_FAINT = 'rgba(247, 244, 236, 0.18)';
const ORANGE = '#FF8500';
const HUB_NAVY = '#101B35';

function buildGearPath(
  cx: number,
  cy: number,
  teeth: number,
  outerR: number,
  rootR: number,
  phaseDeg = 0,
): string {
  const step = (Math.PI * 2) / teeth;
  const phase = (phaseDeg * Math.PI) / 180;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a0 = phase + i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.74;
    const p = (r: number, a: number) =>
      `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
    pts.push(
      `${i === 0 ? 'M' : 'L'}${p(rootR, a0)}`,
      `L${p(rootR, a1)}`,
      `L${p(outerR, a2)}`,
      `L${p(outerR, a3)}`,
      `L${p(rootR, a4)}`,
    );
  }
  return `${pts.join(' ')} Z`;
}

// Shared module m = 1.75 => pitch radii 10.5 (12T) + 7.0 (8T) = 17.5 center distance
const GEAR_MAJOR_PATH = buildGearPath(21, 28, 12, 12.1, 8.9, 0);
const GEAR_MINOR_PATH = buildGearPath(38.5, 28, 8, 8.6, 5.4, 22.5);

const HELIX_Y = [12, 17.3, 22.6, 28, 33.4, 38.7, 44] as const;

const ECO_NODES = Array.from({ length: 7 }, (_, i) => {
  const angle = (i * Math.PI * 2) / 7 - Math.PI / 2;
  return {
    x: Number((28 + Math.cos(angle) * 16.5).toFixed(2)),
    y: Number((28 + Math.sin(angle) * 16.5).toFixed(2)),
    accent: i === 0,
  };
});

function DisciplineGlyph({ discipline }: { discipline: SceneDisciplineId }) {
  switch (discipline) {
    case 'computing-ai':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          {/* Chip pins */}
          {[22, 28, 34].map((p) => (
            <g key={p} stroke={IVORY_MUTED} strokeWidth="1.4" strokeLinecap="round">
              <line x1={p} y1="10" x2={p} y2="15" />
              <line x1={p} y1="41" x2={p} y2="46" />
              <line x1="10" y1={p} x2="15" y2={p} />
              <line x1="41" y1={p} x2="46" y2={p} />
            </g>
          ))}
          <rect x="15" y="15" width="26" height="26" rx="3" stroke={IVORY_MUTED} strokeWidth="1.5" />
          <rect
            x="15"
            y="15"
            width="26"
            height="26"
            rx="3"
            pathLength="104"
            stroke={ORANGE}
            strokeWidth="1.7"
            strokeLinecap="round"
            className="ds-cpu-trace"
          />
          <rect x="22" y="22" width="12" height="12" rx="1.5" stroke={IVORY} strokeWidth="1.35" />
          <rect x="25.5" y="25.5" width="5" height="5" rx="0.8" fill={ORANGE} className="ds-cpu-core" />
        </svg>
      );

    case 'robotics-mechatronics':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <line x1="13" y1="44" x2="43" y2="44" stroke={IVORY_MUTED} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18 44v-3.5h14V44" stroke={IVORY} strokeWidth="1.5" strokeLinejoin="round" />
          <g className="ds-robot-shoulder">
            <line x1="25" y1="38" x2="18" y2="25" stroke={IVORY} strokeWidth="2.4" strokeLinecap="round" />
            <g className="ds-robot-elbow">
              <line x1="18" y1="25" x2="34" y2="18" stroke={IVORY} strokeWidth="2" strokeLinecap="round" />
              <path
                d="M34 18l4.5-3.2M34 18l4.8 2.6"
                stroke={ORANGE}
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <circle cx="34" cy="18" r="2.1" fill={ORANGE} />
            </g>
            <circle cx="18" cy="25" r="2.6" fill={HUB_NAVY} stroke={IVORY} strokeWidth="1.5" />
          </g>
          <circle cx="25" cy="38" r="3" fill={HUB_NAVY} stroke={ORANGE} strokeWidth="1.6" />
        </svg>
      );

    case 'mechanical-engineering':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <g className="ds-gear-major">
            <path d={GEAR_MAJOR_PATH} stroke={IVORY} strokeWidth="1.45" strokeLinejoin="round" />
            <circle cx="21" cy="28" r="3.4" stroke={IVORY_MUTED} strokeWidth="1.35" />
            <circle cx="21" cy="28" r="1.2" fill={IVORY} />
          </g>
          <g className="ds-gear-minor">
            <path d={GEAR_MINOR_PATH} stroke={ORANGE} strokeWidth="1.45" strokeLinejoin="round" />
            <circle cx="38.5" cy="28" r="2.1" fill={HUB_NAVY} stroke={ORANGE} strokeWidth="1.3" />
          </g>
        </svg>
      );

    case 'electronics-communication':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <line x1="17" y1="45" x2="39" y2="45" stroke={IVORY_MUTED} strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M28 19L21.5 45M28 19L34.5 45M24.2 34h7.6M25.6 27.5h4.8"
            stroke={IVORY}
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="ds-rf-arc">
            <path
              d="M21 11.5a9.5 9.5 0 0 0 0 11M35 11.5a9.5 9.5 0 0 1 0 11"
              stroke={ORANGE}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
          <g className="ds-rf-arc ds-rf-arc-delay">
            <path
              d="M17.5 8.5a14 14 0 0 0 0 17M38.5 8.5a14 14 0 0 1 0 17"
              stroke={ORANGE}
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </g>
          <circle cx="28" cy="17" r="2.3" fill={ORANGE} />
        </svg>
      );

    case 'civil-engineering':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          {/* Stay cables */}
          <g stroke={IVORY_MUTED} strokeWidth="1.15" strokeLinecap="round">
            <line x1="18" y1="16" x2="9" y2="35" />
            <line x1="18" y1="16" x2="14" y2="35" />
            <line x1="18" y1="16" x2="23" y2="35" />
            <line x1="18" y1="16" x2="27" y2="35" />
            <line x1="38" y1="16" x2="29" y2="35" />
            <line x1="38" y1="16" x2="33" y2="35" />
            <line x1="38" y1="16" x2="42" y2="35" />
            <line x1="38" y1="16" x2="47" y2="35" />
          </g>
          {/* Towers */}
          <path d="M18 14v27M38 14v27" stroke={IVORY} strokeWidth="2.1" strokeLinecap="round" />
          {/* Road deck */}
          <line x1="6" y1="35" x2="50" y2="35" stroke={IVORY} strokeWidth="1.8" strokeLinecap="round" />
          {/* Traveling span vehicle */}
          <rect
            x="9"
            y="30.8"
            width="6.5"
            height="2.7"
            rx="1"
            fill={ORANGE}
            className="ds-bridge-car"
          />
        </svg>
      );

    case 'biotechnology-healthcare':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <line x1="28" y1="10" x2="28" y2="46" stroke={IVORY_FAINT} strokeWidth="1" strokeDasharray="2 3" />
          {HELIX_Y.map((y, idx) => {
            const delay = `${(-idx * 0.24).toFixed(2)}s`;
            return (
              <g key={y}>
                <line
                  x1="19.5"
                  y1={y}
                  x2="36.5"
                  y2={y}
                  stroke={IVORY_MUTED}
                  strokeWidth="1.25"
                  className="ds-helix-rung"
                  style={{ transformOrigin: `28px ${y}px`, animationDelay: delay }}
                />
                <circle
                  cx="28"
                  cy={y}
                  r="2.2"
                  fill={IVORY}
                  className="ds-helix-a"
                  style={{ transformOrigin: `28px ${y}px`, animationDelay: delay }}
                />
                <circle
                  cx="28"
                  cy={y}
                  r="2.2"
                  fill={ORANGE}
                  className="ds-helix-b"
                  style={{ transformOrigin: `28px ${y}px`, animationDelay: delay }}
                />
              </g>
            );
          })}
        </svg>
      );

    case 'energy-sustainability':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <line x1="18" y1="46" x2="38" y2="46" stroke={IVORY_MUTED} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M26.6 46L27.5 22h1L29.4 46" fill={IVORY} fillOpacity="0.88" />
          <g className="ds-turbine-rotor">
            {[0, 120, 240].map((deg) => (
              <path
                key={deg}
                d="M28 22L26.8 11.8c0-.9 2.4-.9 2.4 0L28 22Z"
                fill={IVORY}
                transform={`rotate(${deg} 28 22)`}
              />
            ))}
          </g>
          <circle cx="28" cy="22" r="2.6" fill={ORANGE} stroke={HUB_NAVY} strokeWidth="1" />
        </svg>
      );

    case 'architectural':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <path d="M28 13L46 28L28 43L10 28Z" stroke={IVORY_MUTED} strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M19 20.5L37 35.5M37 20.5L19 35.5" stroke={IVORY_FAINT} strokeWidth="1" />
          <path
            d="M28 13L46 28L28 43L10 28Z"
            pathLength="100"
            stroke={ORANGE}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ds-iso-loop"
          />
          <circle cx="28" cy="28" r="2.2" fill={IVORY} />
        </svg>
      );

    case 'ecosystem':
      return (
        <svg viewBox="0 0 56 56" width="100%" height="100%" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="16.5" stroke={IVORY_FAINT} strokeWidth="1.2" />
          <g className="ds-eco-orbit">
            {ECO_NODES.map((n, i) => (
              <circle
                key={i}
                cx={n.x}
                cy={n.y}
                r={n.accent ? 2.5 : 2.1}
                fill={n.accent ? ORANGE : IVORY}
              />
            ))}
          </g>
          <circle cx="28" cy="28" r="3.4" fill={ORANGE} />
        </svg>
      );
  }
}

/**
 * Restrained GPU-composited loading indicator shown while WebGL 3D scenes load.
 * Renders a crisp, discipline-matched geometric glyph when `discipline` is given,
 * or a minimal loading ring otherwise.
 */
export function SceneSpinner({
  discipline,
  label = 'Loading animation',
  surface = 'navy',
  size = 'md',
  className,
}: SceneSpinnerProps) {
  const glyphBox = size === 'sm' ? 'h-9 w-9' : 'h-12 w-12';
  const ringPx = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';

  return (
    <div
      role="status"
      aria-live="polite"
      data-spinner-discipline={discipline ?? 'generic'}
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden select-none',
        className,
      )}
      style={
        surface === 'navy'
          ? {
              background:
                'radial-gradient(ellipse at 34% 26%, #203451 0%, #14223B 54%, #101B35 100%)',
            }
          : undefined
      }
    >
      {discipline ? (
        <span aria-hidden="true" className={cn('block', glyphBox)}>
          <DisciplineGlyph discipline={discipline} />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'block rounded-full border-2 border-ivory/20 border-t-orange animate-spin motion-reduce:animate-none',
            ringPx,
          )}
        />
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
}
