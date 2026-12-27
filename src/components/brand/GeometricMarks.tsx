import { cn } from '@/lib/cn';

interface MarkProps {
  size?: number;
  className?: string;
  color?: string;
  strokeWidth?: number;
  title?: string;
}

/**
 * Six-spoke Swiss modernist asterisk — signature exhibition identity mark.
 */
export function OrangeAsterisk({
  size = 24,
  className,
  color = 'var(--color-accent-brand)',
  strokeWidth = 2.4,
  title,
}: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="butt">
        <line x1="16" y1="3" x2="16" y2="29" />
        <line x1="4.74" y1="9.5" x2="27.26" y2="22.5" />
        <line x1="4.74" y1="22.5" x2="27.26" y2="9.5" />
      </g>
    </svg>
  );
}

/**
 * Solid minimal circle for punctuation, bullets & editorial balance.
 */
export function MinimalCircle({
  size = 10,
  className,
  color = 'currentColor',
}: Pick<MarkProps, 'size' | 'className' | 'color'>) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-block shrink-0 rounded-full', className)}
      style={{ width: size, height: size, backgroundColor: color }}
    />
  );
}

/**
 * Thin circular outline consistent with editorial 1.5px stroke language.
 */
export function CircularOutline({
  size = 48,
  className,
  color = 'currentColor',
  strokeWidth = 1.5,
}: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <circle
        cx="24"
        cy="24"
        r={24 - strokeWidth}
        stroke={color}
        strokeWidth={strokeWidth}
      />
    </svg>
  );
}

export interface EditorialArcProps extends MarkProps {
  variant?: 'quarter' | 'half' | 'double';
  rotation?: 0 | 90 | 180 | 270;
}

/**
 * Minimal quarter, half, or double concentric Swiss geometric arc.
 */
export function EditorialArc({
  size = 64,
  className,
  color = 'currentColor',
  strokeWidth = 1.5,
  variant = 'quarter',
  rotation = 0,
}: EditorialArcProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={cn('shrink-0', className)}
      style={{ transform: rotation ? `rotate(${rotation}deg)` : undefined }}
      aria-hidden="true"
    >
      {variant === 'quarter' && (
        <path
          d="M6 58 A52 52 0 0 1 58 6"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      )}
      {variant === 'half' && (
        <path
          d="M6 44 A26 26 0 0 1 58 44"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      )}
      {variant === 'double' && (
        <>
          <path
            d="M6 58 A52 52 0 0 1 58 6"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <path
            d="M22 58 A36 36 0 0 1 58 22"
            stroke={color}
            strokeWidth={strokeWidth}
          />
        </>
      )}
    </svg>
  );
}

export interface GeometricRuleProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  accent?: 'none' | 'dot-start' | 'dot-end' | 'tick-ends';
  color?: string;
}

/**
 * Thin 1px editorial rule with optional restrained geometric terminus.
 */
export function GeometricRule({
  className,
  orientation = 'horizontal',
  accent = 'none',
  color = 'currentColor',
}: GeometricRuleProps) {
  if (orientation === 'vertical') {
    return (
      <div
        aria-hidden="true"
        className={cn('inline-flex flex-col items-center h-full min-h-8', className)}
      >
        {(accent === 'dot-start' || accent === 'tick-ends') && (
          <span
            className="block shrink-0"
            style={{
              width: accent === 'dot-start' ? 5 : 9,
              height: accent === 'dot-start' ? 5 : 1,
              borderRadius: accent === 'dot-start' ? '9999px' : '0',
              backgroundColor: color,
            }}
          />
        )}
        <span className="flex-1 w-px" style={{ backgroundColor: color }} />
        {(accent === 'dot-end' || accent === 'tick-ends') && (
          <span
            className="block shrink-0"
            style={{
              width: accent === 'dot-end' ? 5 : 9,
              height: accent === 'dot-end' ? 5 : 1,
              borderRadius: accent === 'dot-end' ? '9999px' : '0',
              backgroundColor: color,
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn('flex items-center w-full', className)}
    >
      {(accent === 'dot-start' || accent === 'tick-ends') && (
        <span
          className="block shrink-0"
          style={{
            width: accent === 'dot-start' ? 5 : 1,
            height: accent === 'dot-start' ? 5 : 9,
            borderRadius: accent === 'dot-start' ? '9999px' : '0',
            backgroundColor: color,
          }}
        />
      )}
      <span className="flex-1 h-px" style={{ backgroundColor: color }} />
      {(accent === 'dot-end' || accent === 'tick-ends') && (
        <span
          className="block shrink-0"
          style={{
            width: accent === 'dot-end' ? 5 : 1,
            height: accent === 'dot-end' ? 5 : 9,
            borderRadius: accent === 'dot-end' ? '9999px' : '0',
            backgroundColor: color,
          }}
        />
      )}
    </div>
  );
}

export interface DirectionalArrowProps extends MarkProps {
  direction?: 'right' | 'left' | 'up-right' | 'down';
}

/**
 * Minimal crisp Swiss directional arrow matching hairline typography strokes.
 */
export function DirectionalArrow({
  size = 18,
  direction = 'right',
  className,
  color = 'currentColor',
  strokeWidth = 1.5,
}: DirectionalArrowProps) {
  const rotationMap: Record<NonNullable<DirectionalArrowProps['direction']>, number> = {
    right: 0,
    down: 90,
    left: 180,
    'up-right': -45,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={cn('shrink-0', className)}
      style={{ transform: `rotate(${rotationMap[direction]}deg)` }}
      aria-hidden="true"
    >
      <path
        d="M3 10 H16 M11.5 5.5 L16 10 L11.5 14.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export interface DottedPatternProps {
  cols?: number;
  rows?: number;
  gap?: number;
  dotSize?: number;
  color?: string;
  className?: string;
}

/**
 * Regular Swiss dot matrix pattern rendered with lightweight inline SVG circles.
 */
export function DottedPattern({
  cols = 6,
  rows = 4,
  gap = 12,
  dotSize = 2.5,
  color = 'currentColor',
  className,
}: DottedPatternProps) {
  const width = (cols - 1) * gap + dotSize * 2;
  const height = (rows - 1) * gap + dotSize * 2;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      {Array.from({ length: rows }).map((_, row) =>
        Array.from({ length: cols }).map((__, col) => (
          <circle
            key={`${row}-${col}`}
            cx={dotSize + col * gap}
            cy={dotSize + row * gap}
            r={dotSize / 2}
            fill={color}
          />
        )),
      )}
    </svg>
  );
}

export interface ChapterMarkerProps {
  index: string;
  label?: string;
  tone?: 'dark' | 'light' | 'accent';
  className?: string;
}

/**
 * Editorial chapter marker pairing tabular numbering, hairline rule & brand mark.
 */
export function ChapterMarker({
  index,
  label,
  tone = 'dark',
  className,
}: ChapterMarkerProps) {
  const textColor =
    tone === 'light'
      ? 'text-ivory'
      : tone === 'accent'
        ? 'text-red'
        : 'text-navy';
  const ruleColor =
    tone === 'light'
      ? 'rgba(247, 244, 236, 0.35)'
      : 'rgba(16, 27, 53, 0.3)';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-3 type-label type-tabular',
        textColor,
        className,
      )}
    >
      <OrangeAsterisk
        size={11}
        color={tone === 'accent' ? 'var(--color-accent-editorial)' : 'var(--color-accent-brand)'}
        strokeWidth={2.8}
      />
      <span>{index}</span>
      {label && (
        <>
          <span
            aria-hidden="true"
            className="inline-block w-6 h-px"
            style={{ backgroundColor: ruleColor }}
          />
          <span className={tone === 'light' ? 'text-ivory/80' : 'text-slate-ink'}>
            {label}
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Restrained abstract geometric emblem uniting circle, arc, crosshair & asterisk.
 */
export function AbstractGeometricPattern({
  size = 160,
  tone = 'dark',
  className,
}: {
  size?: number;
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const primary = tone === 'light' ? 'var(--palette-ivory)' : 'var(--palette-navy)';
  const muted =
    tone === 'light' ? 'rgba(247, 244, 236, 0.28)' : 'rgba(16, 27, 53, 0.2)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="144" height="144" stroke={muted} strokeWidth="1" />
      <line x1="8" y1="80" x2="152" y2="80" stroke={muted} strokeWidth="1" />
      <line x1="80" y1="8" x2="80" y2="152" stroke={muted} strokeWidth="1" />
      <circle cx="80" cy="80" r="52" stroke={primary} strokeWidth="1.5" />
      <path d="M80 28 A52 52 0 0 1 132 80" stroke="var(--palette-orange)" strokeWidth="2.5" />
      <circle cx="28" cy="132" r="5" fill="var(--palette-red)" />
      <g stroke="var(--palette-orange)" strokeWidth="2" transform="translate(116 20)">
        <line x1="12" y1="2" x2="12" y2="22" />
        <line x1="3.3" y1="7" x2="20.7" y2="17" />
        <line x1="3.3" y1="17" x2="20.7" y2="7" />
      </g>
    </svg>
  );
}
