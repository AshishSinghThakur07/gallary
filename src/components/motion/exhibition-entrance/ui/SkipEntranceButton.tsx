import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ENTRANCE_POLICY } from '../config/entrancePolicy';
import { TRANSITION_CONFIG } from '../config/transitionConfig';

export interface SkipEntranceButtonProps {
  /** Invoked immediately on click, Enter, or Space activation. */
  onSkip: () => void;
  /** Optional custom positioning override (defaults to bottom-right safe area). */
  className?: string;
}

/**
 * Restrained minimal cinema Skip Intro control rendered above the entrance
 * overlay in the bottom-right safe area. Meets >=44px touch target, crisp
 * keyboard focus outline, subtle translucent slate-navy backing, and smooth hover.
 */
export function SkipEntranceButton({
  onSkip,
  className,
}: SkipEntranceButtonProps) {
  return (
    <button
      type="button"
      onClick={onSkip}
      data-entrance-skip
      data-entrance-control
      className={cn(
        'fixed pointer-events-auto cursor-pointer inline-flex items-center justify-center gap-2',
        'min-h-[44px] min-w-[44px] max-w-[calc(100vw-2rem)] px-4 py-2 rounded-none',
        'border border-ivory/25 bg-[#101827]/72 backdrop-blur-sm text-ivory/90',
        'font-sans font-semibold text-[0.6875rem] tracking-[0.18em] uppercase leading-none whitespace-nowrap',
        'transition-[border-color,color,background-color,transform] duration-200 ease-[var(--ease-standard)]',
        'hover:border-orange/80 hover:text-orange hover:bg-[#101827]/90 active:scale-[0.985]',
        'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
        'right-[max(env(safe-area-inset-right),clamp(1rem,3vw,2.25rem))]',
        'bottom-[max(env(safe-area-inset-bottom),clamp(1.25rem,3.2vh,2.25rem))]',
        className,
      )}
      style={{ zIndex: TRANSITION_CONFIG.layers.controls }}
    >
      <span>{ENTRANCE_POLICY.skipButtonLabel}</span>
      <ArrowRight
        size={13}
        strokeWidth={1.8}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </button>
  );
}
