import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface PaperFrameProps {
  children: ReactNode;
  tone?: 'ivory' | 'white' | 'navy';
  /** Adds realistic offset backing sheet simulating stacked architectural prints. */
  layered?: boolean;
  /** Physically believable upper-right folded corner under soft upper-left lighting. */
  foldedCorner?: boolean;
  /** Subtle grounded lift response on hover (disabled cleanly inside dense static grids). */
  interactive?: boolean;
  className?: string;
}

/**
 * GR-02 Realistic Architectural Presentation Sheet.
 * - Soft studio light originating from the upper-left corner.
 * - 3-layer grounded contact/ambient shadow (no SaaS halos).
 * - Crisp top/left highlight rim + deeper bottom/right material edge thickness.
 * - Unique-ID SVG reverse-flap folded corner matching responsive clip-path.
 */
export function PaperFrame({
  children,
  tone = 'white',
  layered = false,
  foldedCorner = false,
  interactive = false,
  className,
}: PaperFrameProps) {
  const uid = useId().replace(/:/g, '');
  const flapId = `pf-flap-${uid}`;
  const shadowId = `pf-shadow-${uid}`;
  const isDark = tone === 'navy';

  const surfaceClass = isDark
    ? 'bg-navy-elevated text-ivory border-t-ivory/22 border-l-ivory/18 border-r-ivory/10 border-b-[#0B1224]'
    : tone === 'ivory'
      ? 'bg-ivory text-navy border-t-white border-l-[#F0ECE2] border-r-[#D2CFC7] border-b-[#C8C3B8]'
      : 'bg-white text-navy border-t-white border-l-[#ECE9E2] border-r-[#D2CFC7] border-b-[#C5C0B5]';

  return (
    <div className={cn('relative', interactive && 'group/paper', className)}>
      {/* Layer 02 — Subtle offset backing sheet (HG-05: 4–7px H, 5–9px V under upper-left light) */}
      {layered && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 rounded-[2px] border transition-transform duration-250 ease-out',
            'translate-x-[4px] translate-y-[5px] sm:translate-x-[6px] sm:translate-y-[7px]',
            interactive &&
              'group-hover/paper:translate-x-[7px] group-hover/paper:translate-y-[8px]',
            isDark
              ? 'bg-[#142038] border-ivory/12'
              : 'bg-[#EFECE2] border-[#D7D2C6]',
          )}
        />
      )}

      {/* Layer 03 — Primary presentation board (HG-05: 8–12px mobile, 14–20px desktop padding) */}
      <div
        className={cn(
          'relative border rounded-[2px] p-2.5 sm:p-4 lg:p-[18px] transition-all duration-250 ease-out',
          surfaceClass,
          interactive && 'group-hover/paper:-translate-y-[2px]',
          foldedCorner &&
            '[clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,0_100%)] sm:[clip-path:polygon(0_0,calc(100%-22px)_0,100%_22px,100%_100%,0_100%)] lg:[clip-path:polygon(0_0,calc(100%-24px)_0,100%_24px,100%_100%,0_100%)]',
        )}
        style={{
          boxShadow: isDark
            ? '0 1px 2px rgba(5, 10, 22, 0.3), 2px 5px 12px rgba(5, 10, 22, 0.28)'
            : 'var(--shadow-paper-board)',
        }}
      >
        {!isDark && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[2px] shadow-[inset_1px_1px_0_rgba(255,255,255,0.85)]"
          />
        )}
        {children}
      </div>

      {/* Realistic folded corner reverse paper surface + crease + drop shadow */}
      {foldedCorner && (
        <svg
          aria-hidden="true"
          viewBox="0 0 28 28"
          className={cn(
            'pointer-events-none absolute top-0 right-0 overflow-visible w-[14px] h-[14px] sm:w-[22px] sm:h-[22px] lg:w-[24px] lg:h-[24px] transition-transform duration-250 ease-out',
            interactive && 'group-hover/paper:-translate-y-[2px]',
          )}
        >
          <defs>
            <linearGradient id={flapId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isDark ? '#2B3B5E' : '#F4F1EA'} />
              <stop offset="100%" stopColor={isDark ? '#1A2847' : '#DBD5C8'} />
            </linearGradient>
            <linearGradient id={shadowId} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isDark ? 'rgba(5,10,22,0.45)' : 'rgba(16,27,53,0.18)'} />
              <stop offset="100%" stopColor="rgba(16,27,53,0)" />
            </linearGradient>
          </defs>
          {/* Cast shadow falling onto the sheet below-left of the reverse flap */}
          <polygon points="-2,1 27,31 -3,31" fill={`url(#${shadowId})`} opacity="0.85" />
          {/* Physical reverse paper triangle anchored flush to the diagonal crease */}
          <polygon
            points="0,0 28,28 0,28"
            fill={`url(#${flapId})`}
            stroke={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(16,27,53,0.10)'}
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
          <line
            x1="0"
            y1="0"
            x2="28"
            y2="28"
            stroke={isDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.92)'}
            strokeWidth="1"
          />
        </svg>
      )}
    </div>
  );
}
