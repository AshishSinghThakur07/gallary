import type { ReactNode } from 'react';
import { PaperFrame } from '../paper';
import { cn } from '@/lib/cn';

export interface PaperSceneFrameProps {
  children: ReactNode;
  stampLabel: string;
  stampSublabel?: string;
  caption?: string;
  figureRef?: string;
  metaRight?: string;
  tone?: 'white' | 'ivory' | 'navy';
  aspectClass?: string;
  foldedCorner?: boolean;
  layered?: boolean;
  className?: string;
}

/**
 * GR-02 Refined Architectural Presentation Board framing 3D views & plates.
 * Replaces chunky outlined stamps and uppercase captions with a crisp studio
 * title strip, 1px inner mounting border, and sentence-case captions.
 */
export function PaperSceneFrame({
  children,
  stampLabel,
  stampSublabel = 'RRGI Exhibition 2026',
  caption,
  figureRef,
  metaRight = 'Architectural View',
  tone = 'white',
  aspectClass = 'aspect-[16/10]',
  foldedCorner = false,
  layered = true,
  className,
}: PaperSceneFrameProps) {
  const isDark = tone === 'navy';

  return (
    <figure className={cn('m-0 flex flex-col gap-0', className)}>
      <PaperFrame
        tone={tone}
        layered={layered}
        foldedCorner={foldedCorner}
        interactive
      >
        {/* Clean architectural metadata strip (no boxed stamp clutter) */}
        <div
          className={cn(
            'flex items-center justify-between gap-3 pb-2.5 mb-3 border-b',
            isDark ? 'border-ivory/15' : 'border-[#E4E0D8]',
            foldedCorner && 'pr-5 sm:pr-6',
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="block w-1.5 h-5 bg-orange shrink-0"
            />
            <div className="flex flex-col leading-tight min-w-0">
              <span
                className={cn(
                  'font-sans font-semibold text-[0.6875rem] tracking-[0.1em] uppercase',
                  isDark ? 'text-ivory/80' : 'text-navy/75',
                )}
              >
                {stampLabel}
              </span>
              <span
                className={cn(
                  'font-sans text-[0.75rem] font-medium truncate',
                  isDark ? 'text-ivory' : 'text-navy',
                )}
              >
                {stampSublabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0 shrink">
            {figureRef && (
              <span
                className={cn(
                  'hidden sm:inline-block whitespace-nowrap shrink-0 font-sans text-[0.625rem] font-semibold tracking-[0.1em] uppercase px-1.5 py-0.5 border rounded-[1px]',
                  isDark
                    ? 'border-ivory/20 text-ivory/75'
                    : 'border-[#D8D3C7] text-navy/70',
                )}
              >
                {figureRef}
              </span>
            )}
            <span
              className={cn(
                'font-sans text-[0.625rem] sm:text-[0.6875rem] font-medium tracking-[0.09em] uppercase truncate',
                isDark ? 'text-ivory/60' : 'text-[#59626E]',
              )}
            >
              {metaRight}
            </span>
          </div>
        </div>

        {/* Mounted inner visualization panel with 1px architectural seam */}
        <div
          className={cn(
            'relative w-full overflow-hidden rounded-[2px] border',
            isDark ? 'border-ivory/18' : 'border-[#B8BDC5]',
            aspectClass,
          )}
        >
          {children}
        </div>

        {/* Compact sentence-case caption mounted inside the presentation sheet */}
        {caption && (
          <figcaption
            className={cn(
              'pt-2 sm:pt-2.5 font-sans text-[0.6875rem] sm:text-[0.75rem] lg:text-[0.8125rem] leading-[1.45] normal-case',
              isDark ? 'text-ivory/72' : 'text-[#59626E]',
            )}
          >
            {caption}
          </figcaption>
        )}
      </PaperFrame>
    </figure>
  );
}
