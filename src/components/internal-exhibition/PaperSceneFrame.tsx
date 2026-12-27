import type { ReactNode } from 'react';
import { ExhibitionStamp, PaperFrame } from '../paper';
import { cn } from '@/lib/cn';

export interface PaperSceneFrameProps {
  children: ReactNode;
  stampLabel: string;
  stampSublabel?: string;
  caption?: string;
  tone?: 'white' | 'ivory' | 'navy';
  aspectClass?: string;
  foldedCorner?: boolean;
  layered?: boolean;
  className?: string;
}

/**
 * Tactile museum-catalogue paper mount framing an internal 3D scene viewport
 * or calibrated editorial photograph.
 */
export function PaperSceneFrame({
  children,
  stampLabel,
  stampSublabel = 'RRGI Exhibition 2026',
  caption,
  tone = 'white',
  aspectClass = 'aspect-[16/10]',
  foldedCorner = false,
  layered = true,
  className,
}: PaperSceneFrameProps) {
  return (
    <figure className={cn('m-0 flex flex-col gap-3', className)}>
      <PaperFrame tone={tone} layered={layered} foldedCorner={foldedCorner}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 px-0.5">
          <ExhibitionStamp
            label={stampLabel}
            sublabel={stampSublabel}
            tone={tone === 'navy' ? 'light' : 'orange'}
          />
          <span
            className={cn(
              'type-label text-[0.6875rem]',
              tone === 'navy' ? 'text-ivory/60' : 'text-slate-ink',
            )}
          >
            Architectural View
          </span>
        </div>
        <div
          className={cn(
            'relative w-full overflow-hidden border',
            tone === 'navy' ? 'border-ivory/15' : 'border-navy/15',
            aspectClass,
          )}
        >
          {children}
        </div>
      </PaperFrame>
      {caption && (
        <figcaption
          className={cn(
            'type-label text-[0.75rem]',
            tone === 'navy' ? 'text-ivory/70' : 'text-slate-ink',
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
